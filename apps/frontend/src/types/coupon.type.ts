import type { TResponse } from "./response.type";

export type TDiscountType = "percentage" | "fixed";

export type TCoupon = {
  _id: string;
  code: string;
  discount_type: TDiscountType;
  discount_value: number;
  /** Amounts are in US dollars; 0 means no limit. */
  fixed_amount: number;
  min_purchase_amount: number;
  max_discount_amount: number;
  valid_from: string;
  valid_until: string;
  usage_limit: number;
  usage_count: number;
  applicable_packages: string[];
  is_active: boolean;
  is_deleted: boolean;
  created_at?: string;
  updated_at?: string;
};

export type TCouponResponse = TResponse<TCoupon>;
export type TCouponsResponse = TResponse<TCoupon[]>;

export type TValidateCouponResponse = TResponse<{
  discount_amount: number;
}>;
