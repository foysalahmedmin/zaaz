import type { TFeature } from "./feature.type";
import type { TInterval } from "./interval.type";
import type { TResponse } from "./response.type";

// Embedded feature data structure for history
export type TFeatureHistory = TFeature;

// Embedded interval data structure for history
export type TIntervalHistory = TInterval;

// Embedded package-price data structure for history
export type TPackagePriceHistory = {
  _id: string;
  interval: TIntervalHistory;
  price: number;
  previous_price?: number;
  credits: number;
  is_initial: boolean;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
};

export type TPackageHistory = {
  _id: string;
  package: string;
  value: string;
  name: string;
  description?: string;
  content?: string;
  type?: "credits" | "subscription";
  badge?: string;
  points?: string[];
  features: TFeatureHistory[]; // Embedded feature objects
  prices: TPackagePriceHistory[];
  sequence?: number;
  is_active: boolean;
  version?: number;
  is_deleted?: boolean;
  created_at?: string;
  updated_at?: string;
};

export type TPackageHistoryResponse = TResponse<TPackageHistory>;
export type TPackageHistoriesResponse = TResponse<TPackageHistory[]>;
