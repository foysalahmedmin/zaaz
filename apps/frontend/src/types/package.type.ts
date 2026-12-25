import type { TFeature } from "./feature.type";
import type { TResponse } from "./response.type";

export type TCurrency = "USD" | "BDT";

export type TPackagePriceItem = {
  _id: string;
  interval: {
    _id: string;
    name: string;
    duration: number;
  };
  price: number;
  price_bdt?: number;
  previous_price?: number;
  credits: number;
  is_initial: boolean;
  is_active: boolean;
};

export type TPackage = {
  _id: string;
  value: string;
  name: string;
  description?: string;
  content?: string;
  type?: "credits" | "subscription";
  badge?: string;
  points?: string[];
  features: TFeature[];
  prices: TPackagePriceItem[];
  sequence?: number;
  is_active: boolean;
  is_initial?: boolean;
  is_deleted?: boolean;
  created_at?: string;
  updated_at?: string;
};

export type TPackagePayload = Partial<
  Omit<TPackage, "_id" | "features" | "prices">
> & {
  features?: string[];
  prices?: {
    interval: string;
    price: number;
    credits: number;
    is_initial: boolean;
    is_active: boolean;
  }[];
};

export type TPackageResponse = TResponse<TPackage>;
export type TPackagesResponse = TResponse<TPackage[]>;
