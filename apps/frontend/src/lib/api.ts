import { ENV } from "@/config";
import { clearSession, readSession, writeSession } from "@/lib/session";
import type { AuthResponse } from "@/types/auth.type";
import type { TErrorResponse } from "@/types/response.type";
import type { AxiosError, InternalAxiosRequestConfig } from "axios";
import axios from "axios";

type RequestConfig = InternalAxiosRequestConfig & { _retry?: boolean };

const api = axios.create({
  baseURL: ENV.api_url,
});

api.interceptors.request.use((config: RequestConfig) => {
  const { token } = readSession();

  if (config.headers.Authorization) {
    // Sent with its own token (an emailed link): renewing the session won't help
    config._retry = true;
  } else if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

let refreshing: Promise<string> | null = null;

/** Requests that fail together share one refresh call. */
const refreshAccessToken = () => {
  // Plain axios: a 401 from this call must not start another refresh
  refreshing ??= axios
    .post<AuthResponse>(`${ENV.api_url}/api/auth/refresh-token`, null, {
      withCredentials: true,
    })
    .then(({ data }) => {
      if (!data.data?.token) throw new Error("No new token returned");
      writeSession(data.data);
      return data.data.token;
    })
    .finally(() => {
      refreshing = null;
    });

  return refreshing;
};

/** "Validation Error" helps nobody: show which field is wrong and why. */
const describe = (data?: TErrorResponse) => {
  if (!data?.sources?.length) return;
  data.message = data.sources
    .map(({ path, message }) =>
      message === "Required" ? `${path} is required` : message,
    )
    .join(". ");
};

api.interceptors.response.use(undefined, async (error: AxiosError) => {
  const request = error.config as RequestConfig | undefined;
  const { token } = readSession();

  describe(error.response?.data as TErrorResponse | undefined);

  // Only a rejected session can be renewed. A 403 means the user is signed in
  // but not allowed, so the session stays.
  if (error.response?.status !== 401 || !request || request._retry || !token) {
    return Promise.reject(error);
  }

  request._retry = true;

  try {
    request.headers.Authorization = `Bearer ${await refreshAccessToken()}`;
  } catch (refreshError) {
    const status = (refreshError as AxiosError).response?.status;

    // Offline, rate limited or a server error: keep the session and try later
    if (status && status < 500 && status !== 429) {
      clearSession();
      // Public pages come back signed out, AuthWrapper sends the rest to sign in
      window.location.reload();
    }
    return Promise.reject(error);
  }

  return api(request);
});

export default api;
