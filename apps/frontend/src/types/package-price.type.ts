import type { TInterval } from "./interval.type";
import type { TResponse } from "./response.type";

export type TPackagePrice = {
  _id: string;
  interval: TInterval | string;
  package: string | { _id: string; name: string; [key: string]: any };
  previous_price?: number;
  price: number;
  credits: number;
  is_initial: boolean;
  is_active: boolean;
  is_deleted?: boolean;
  created_at?: string;
  updated_at?: string;
};

export type TPackagePriceResponse = TResponse<TPackagePrice>;
export type TPackagePricesResponse = TResponse<TPackagePrice[]>;
