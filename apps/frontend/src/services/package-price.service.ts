import api from "@/lib/api";
import type {
  TPackagePrice,
  TPackagePriceResponse,
  TPackagePricesResponse,
} from "@/types/package-price.type";

export const fetchPackagePrices = async (
  query?: Record<string, unknown>,
): Promise<TPackagePricesResponse> => {
  const response = await api.get("/api/package-prices", { params: query });
  return response.data as TPackagePricesResponse;
};

export const fetchPackagePrice = async (
  id: string,
): Promise<TPackagePriceResponse> => {
  const response = await api.get(`/api/package-prices/${id}`);
  return response.data as TPackagePriceResponse;
};

export const createPackagePrice = async (
  payload: Partial<TPackagePrice>,
): Promise<TPackagePriceResponse> => {
  const response = await api.post("/api/package-prices", payload);
  return response.data as TPackagePriceResponse;
};

export const updatePackagePrice = async (
  id: string,
  payload: Partial<TPackagePrice>,
): Promise<TPackagePriceResponse> => {
  const response = await api.patch(`/api/package-prices/${id}`, payload);
  return response.data as TPackagePriceResponse;
};

export const deletePackagePrice = async (
  id: string,
): Promise<TPackagePriceResponse> => {
  const response = await api.delete(`/api/package-prices/${id}`);
  return response.data as TPackagePriceResponse;
};
