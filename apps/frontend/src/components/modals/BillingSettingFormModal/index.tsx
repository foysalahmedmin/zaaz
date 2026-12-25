"use client";

import RecordFormModal, {
  type TFormField,
} from "@/components/partials/RecordFormModal";
import {
  createBillingSetting,
  updateBillingSetting,
} from "@/services/billing-setting.service";
import type { TBillingSetting } from "@/types/billing-setting.type";

type BillingSettingFormModalProps = {
  /** Without it the form creates a new one. */
  setting?: TBillingSetting | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const toForm = (setting?: TBillingSetting | null) => ({
  credit_price: setting?.credit_price ?? NaN,
  is_active: setting?.is_active ?? true,
  is_initial: setting?.is_initial ?? false,
});

type TForm = ReturnType<typeof toForm>;

const FIELDS: TFormField<TForm>[] = [
  {
    name: "credit_price",
    label: "Price of one credit (USD)",
    type: "number",
    step: "any",
    rules: { validate: (value) => Number(value) > 0 || "Enter more than 0" },
  },
  { name: "is_active", label: "Active", type: "checkbox" },
  {
    name: "is_initial",
    label: "Default",
    type: "checkbox",
    helper: "The price that is used to charge credits",
  },
];

const BillingSettingFormModal = ({
  setting,
  isOpen,
  setIsOpen,
}: BillingSettingFormModalProps) => {
  return (
    <RecordFormModal
      noun="credit price"
      record={setting}
      toForm={toForm}
      fields={FIELDS}
      save={({ is_active, ...data }, id) => {
        const payload = {
          ...data,
          is_active,
          status: is_active ? ("active" as const) : ("inactive" as const),
        };
        return id
          ? updateBillingSetting(id, payload)
          : createBillingSetting(payload);
      }}
      queryKeys={["billing-settings"]}
      isOpen={isOpen}
      setIsOpen={setIsOpen}
    />
  );
};

export default BillingSettingFormModal;
