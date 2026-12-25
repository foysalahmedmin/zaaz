"use client";

import RecordFormModal, {
  type TFormField,
} from "@/components/partials/RecordFormModal";
import { createCoupon, updateCoupon } from "@/services/coupon.service";
import { fetchPackages } from "@/services/package.service";
import type { TCoupon } from "@/types/coupon.type";
import { toOptions } from "@/components/partials/ListFilters";
import { useQuery } from "@tanstack/react-query";
import { addDays, endOfDay, format, parseISO, startOfDay } from "date-fns";

type CouponFormModalProps = {
  /** Without it the form creates a new one. */
  coupon?: TCoupon | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const toDateInput = (date: Date) => format(date, "yyyy-MM-dd");

const toForm = (coupon?: TCoupon | null) => ({
  code: coupon?.code ?? "",
  discount_type: coupon?.discount_type ?? ("percentage" as const),
  discount_value: coupon?.discount_value ?? 10,
  max_discount_amount: coupon?.max_discount_amount ?? 0,
  fixed_amount: coupon?.fixed_amount ?? 0,
  min_purchase_amount: coupon?.min_purchase_amount ?? 0,
  usage_limit: coupon?.usage_limit ?? 0,
  valid_from: toDateInput(coupon ? new Date(coupon.valid_from) : new Date()),
  valid_until: toDateInput(
    coupon ? new Date(coupon.valid_until) : addDays(new Date(), 30),
  ),
  applicable_packages: coupon?.applicable_packages ?? [],
  is_active: coupon?.is_active ?? true,
});

type TForm = ReturnType<typeof toForm>;

const CouponFormModal = ({
  coupon,
  isOpen,
  setIsOpen,
}: CouponFormModalProps) => {
  const { data: packages } = useQuery({
    queryKey: ["packages", "options"],
    queryFn: () => fetchPackages({ sort: "name" }),
    enabled: isOpen,
  });
  const isPercentage = (values: TForm) => values.discount_type === "percentage";

  const fields: TFormField<TForm>[] = [
    { name: "code", label: "Code", placeholder: "SAVE10" },
    {
      name: "discount_type",
      label: "Discount",
      type: "select",
      options: [
        ["percentage", "Percentage"],
        ["fixed", "Fixed amount"],
      ],
    },
    {
      name: "discount_value",
      label: "Percentage",
      type: "number",
      step: "0.01",
      isShown: isPercentage,
      rules: { max: { value: 100, message: "Enter 100 or less" } },
    },
    {
      name: "max_discount_amount",
      label: "Largest discount (USD)",
      type: "number",
      step: "0.01",
      isShown: isPercentage,
      helper: "0 means no limit",
    },
    {
      name: "fixed_amount",
      label: "Amount (USD)",
      type: "number",
      step: "0.01",
      isShown: (values) => !isPercentage(values),
    },
    {
      name: "min_purchase_amount",
      label: "Smallest purchase (USD)",
      type: "number",
      step: "0.01",
      helper: "0 means any purchase",
    },
    {
      name: "usage_limit",
      label: "Times it can be used",
      type: "number",
      helper: "0 means no limit",
    },
    { name: "valid_from", label: "Valid from", type: "date" },
    {
      name: "valid_until",
      label: "Valid until",
      type: "date",
      rules: {
        validate: (value, { valid_from }) =>
          value >= valid_from || "This is before the first day",
      },
    },
    {
      name: "applicable_packages",
      label: "Packages",
      type: "checkboxes",
      isOptional: true,
      options: toOptions(packages?.data),
      helper: "Choose none to allow every package",
    },
    { name: "is_active", label: "Active", type: "checkbox" },
  ];

  return (
    <RecordFormModal
      noun="coupon"
      record={coupon}
      toForm={toForm}
      fields={fields}
      save={({ valid_from, valid_until, ...data }, id) => {
        const payload = {
          ...data,
          valid_from: startOfDay(parseISO(valid_from)).toISOString(),
          valid_until: endOfDay(parseISO(valid_until)).toISOString(),
        };
        return id ? updateCoupon(id, payload) : createCoupon(payload);
      }}
      queryKeys={["coupons"]}
      isOpen={isOpen}
      setIsOpen={setIsOpen}
    />
  );
};

export default CouponFormModal;
