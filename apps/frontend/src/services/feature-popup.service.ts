import api from "@/lib/api";
import type {
  TFeaturePopup,
  TFeaturePopupResponse,
  TFeaturePopupsResponse,
} from "@/types/feature-popup.type";

// GET All Feature Popups (Admin)
export async function fetchFeaturePopups(
  query?: Record<string, unknown>,
): Promise<TFeaturePopupsResponse> {
  const response = await api.get("/api/feature-popups", { params: query });
  return response.data as TFeaturePopupsResponse;
}

// GET Single Feature Popup by ID (Admin)
export async function fetchFeaturePopup(
  id: string,
): Promise<TFeaturePopupResponse> {
  const response = await api.get(`/api/feature-popups/${id}`);
  return response.data as TFeaturePopupResponse;
}

export type TFeaturePopupPayload = Partial<
  Omit<TFeaturePopup, "_id" | "image" | "video">
> & {
  /** A new file, or an empty text to remove the saved one. */
  image?: File | "";
  video?: File | "";
};

const toFormData = (payload: TFeaturePopupPayload) => {
  const formData = new FormData();
  Object.entries(payload).forEach(([name, value]) => {
    if (value === undefined) return;
    formData.append(
      name,
      value instanceof File || typeof value === "string"
        ? value
        : JSON.stringify(value),
    );
  });
  return formData;
};

const MULTIPART = { headers: { "Content-Type": "multipart/form-data" } };

// POST Create Feature Popup (Admin)
export async function createFeaturePopup(
  payload: TFeaturePopupPayload,
): Promise<TFeaturePopupResponse> {
  const response = await api.post(
    "/api/feature-popups",
    toFormData(payload),
    MULTIPART,
  );
  return response.data as TFeaturePopupResponse;
}

// PATCH Update Feature Popup (Admin)
export async function updateFeaturePopup(
  id: string,
  payload: TFeaturePopupPayload,
): Promise<TFeaturePopupResponse> {
  const response = await api.patch(
    `/api/feature-popups/${id}`,
    toFormData(payload),
    MULTIPART,
  );
  return response.data as TFeaturePopupResponse;
}

// DELETE Single Feature Popup (Admin)
export async function deleteFeaturePopup(
  id: string,
): Promise<TFeaturePopupResponse> {
  const response = await api.delete(`/api/feature-popups/${id}`);
  return response.data as TFeaturePopupResponse;
}

// DELETE Bulk Feature Popups (Admin)
export async function deleteFeaturePopups(payload: {
  ids: string[];
}): Promise<TFeaturePopupsResponse> {
  const response = await api.delete("/api/feature-popups/bulk", {
    data: payload,
  });
  return response.data as TFeaturePopupsResponse;
}

// DELETE Single Permanent (Admin)
export async function deleteFeaturePopupPermanent(
  id: string,
): Promise<TFeaturePopupResponse> {
  const response = await api.delete(`/api/feature-popups/${id}/permanent`);
  return response.data as TFeaturePopupResponse;
}

// DELETE Bulk Permanent (Admin)
export async function deleteFeaturePopupsPermanent(payload: {
  ids: string[];
}): Promise<TFeaturePopupsResponse> {
  const response = await api.delete("/api/feature-popups/bulk/permanent", {
    data: payload,
  });
  return response.data as TFeaturePopupsResponse;
}

// POST Single Restore (Admin)
export async function restoreFeaturePopup(
  id: string,
): Promise<TFeaturePopupResponse> {
  const response = await api.post(`/api/feature-popups/${id}/restore`);
  return response.data as TFeaturePopupResponse;
}

// POST Bulk Restore (Admin)
export async function restoreFeaturePopups(payload: {
  ids: string[];
}): Promise<TFeaturePopupsResponse> {
  const response = await api.post("/api/feature-popups/bulk/restore", payload);
  return response.data as TFeaturePopupsResponse;
}
