import api from "@/lib/api";
import type { TInterval } from "@/types/interval.type";
import type { TResponse } from "@/types/response.type";

export type TIntervalResponse = TResponse<TInterval>;
export type TIntervalsResponse = TResponse<TInterval[]>;

// GET Public Intervals (No Auth Required)
export async function fetchPublicIntervals(
  query?: Record<string, unknown>,
): Promise<TIntervalsResponse> {
  const response = await api.get("/api/intervals/public", { params: query });
  return response.data as TIntervalsResponse;
}

export const fetchIntervals = async (
  query?: Record<string, unknown>,
): Promise<TIntervalsResponse> => {
  const response = await api.get("/api/intervals", { params: query });
  return response.data as TIntervalsResponse;
};

export const fetchInterval = async (id: string): Promise<TIntervalResponse> => {
  const response = await api.get(`/api/intervals/${id}`);
  return response.data as TIntervalResponse;
};

export const createInterval = async (
  payload: Partial<TInterval>,
): Promise<TIntervalResponse> => {
  const response = await api.post("/api/intervals", payload);
  return response.data as TIntervalResponse;
};

export const updateInterval = async (
  id: string,
  payload: Partial<TInterval>,
): Promise<TIntervalResponse> => {
  const response = await api.patch(`/api/intervals/${id}`, payload);
  return response.data as TIntervalResponse;
};

export const deleteInterval = async (
  id: string,
): Promise<TIntervalResponse> => {
  const response = await api.delete(`/api/intervals/${id}`);
  return response.data as TIntervalResponse;
};

export const restoreInterval = async (
  id: string,
): Promise<TIntervalResponse> => {
  const response = await api.post(`/api/intervals/${id}/restore`);
  return response.data as TIntervalResponse;
};

export const deleteIntervalPermanent = async (
  id: string,
): Promise<TIntervalResponse> => {
  const response = await api.delete(`/api/intervals/${id}/permanent`);
  return response.data as TIntervalResponse;
};
