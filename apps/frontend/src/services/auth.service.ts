import api from "@/lib/api";
import type {
  AuthResponse,
  ChangePasswordPayload,
  ForgetPasswordPayload,
  GoogleSignInPayload,
  ResetPasswordPayload,
  SignInPayload,
  SignUpPayload,
} from "@/types/auth.type";
import type { TUserResponse } from "@/types/user.type";

// POST - Sign In
export async function signIn(payload: SignInPayload): Promise<AuthResponse> {
  const response = await api.post("/api/auth/signin", payload, {
    headers: { "Content-Type": "application/json" },
    withCredentials: true,
  });
  return response.data as AuthResponse;
}

// POST - Google Sign In
export async function googleSignIn(
  payload: GoogleSignInPayload,
): Promise<AuthResponse> {
  const response = await api.post("/api/auth/google-signin", payload, {
    headers: { "Content-Type": "application/json" },
    withCredentials: true,
  });
  return response.data as AuthResponse;
}

// POST - Sign Up
export async function signUp(payload: SignUpPayload): Promise<AuthResponse> {
  const formData = new FormData();
  formData.append("name", payload.name);
  formData.append("email", payload.email);
  formData.append("password", payload.password);
  if (payload.image) formData.append("image", payload.image);

  const response = await api.post("/api/auth/signup", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    withCredentials: true,
  });

  return response.data as AuthResponse;
}

// POST - Logout
export async function logout(): Promise<void> {
  await api.post("/api/auth/logout", undefined, { withCredentials: true });
}

// PATCH - Change Password
export async function changePassword(
  payload: ChangePasswordPayload,
): Promise<AuthResponse> {
  const response = await api.patch("/api/auth/change-password", payload, {
    headers: { "Content-Type": "application/json" },
    withCredentials: true,
  });
  return response.data as AuthResponse;
}

// POST - Forget Password
export async function forgetPassword(
  payload: ForgetPasswordPayload,
): Promise<AuthResponse> {
  const response = await api.post("/api/auth/forget-password", payload, {
    headers: { "Content-Type": "application/json" },
  });
  return response.data as AuthResponse;
}

// PATCH - Reset Password (token from the emailed link)
export async function resetPassword(
  token: string,
  payload: ResetPasswordPayload,
): Promise<AuthResponse> {
  const response = await api.patch("/api/auth/reset-password", payload, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data as AuthResponse;
}

// POST - Email Verification Source
export async function emailVerificationSource(): Promise<AuthResponse> {
  const response = await api.post(
    "/api/auth/email-verification-source",
    undefined,
    {
      headers: { "Content-Type": "application/json" },
    },
  );
  return response.data as AuthResponse;
}

// POST - Email Verification (token from the emailed link)
export async function emailVerification(token: string): Promise<TUserResponse> {
  const response = await api.post("/api/auth/email-verification", undefined, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data as TUserResponse;
}
