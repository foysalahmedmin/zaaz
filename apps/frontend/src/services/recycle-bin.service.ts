import api from "@/lib/api";
import type { TResponse } from "@/types/response.type";

export type TDeletedRecord = {
  _id: string;
  created_at?: string;
  updated_at?: string;
  [key: string]: unknown;
};

/** `path` is the last part of the API address, such as "features". */
export async function fetchDeletedRecords(
  path: string,
  query?: Record<string, unknown>,
): Promise<TResponse<TDeletedRecord[]>> {
  const response = await api.get(`/api/${path}`, {
    params: { ...query, is_deleted: true },
  });
  return response.data;
}

export async function restoreRecord(path: string, id: string) {
  const response = await api.post(`/api/${path}/${id}/restore`);
  return response.data;
}

export async function deleteRecordPermanent(path: string, id: string) {
  const response = await api.delete(`/api/${path}/${id}/permanent`);
  return response.data;
}
