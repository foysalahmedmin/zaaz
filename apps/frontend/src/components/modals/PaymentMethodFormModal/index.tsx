"use client";

import RecordFormModal, {
  type TFormField,
  NAME_RULES,
  TEXT_RULES,
} from "@/components/partials/RecordFormModal";
import {
  createPaymentMethod,
  updatePaymentMethod,
} from "@/services/payment-method.service";
import type { TPaymentMethod } from "@/types/payment-method.type";

type PaymentMethodFormModalProps = {
  /** Without it the form creates a new one. */
  method?: TPaymentMethod | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const isJsonObject = (text: string) => {
  if (!text) return true;
  try {
    const value = JSON.parse(text);
    return typeof value === "object" && value !== null && !Array.isArray(value);
  } catch {
    return false;
  }
};

const toForm = (method?: TPaymentMethod | null) => ({
  name: method?.name ?? "",
  value: method?.value ?? "",
  currencies: method?.currencies ?? ["USD"],
  description: method?.description ?? "",
  config: "",
  sequence: method?.sequence ?? 0,
  is_test: method?.is_test ?? false,
  is_recurring: method?.is_recurring ?? false,
  is_active: method?.is_active ?? true,
});

type TForm = ReturnType<typeof toForm>;

const FIELDS: TFormField<TForm>[] = [
  { name: "name", label: "Name", rules: NAME_RULES },
  {
    name: "value",
    label: "Gateway",
    type: "select",
    options: [
      ["stripe", "Stripe"],
      ["sslcommerz", "SSLCommerz"],
      ["bkash", "bKash"],
    ],
  },
  {
    name: "currencies",
    label: "Currencies",
    type: "checkboxes",
    options: [
      ["USD", "US dollar"],
      ["BDT", "Bangladeshi taka"],
    ],
    rules: {
      validate: (value) =>
        (value as string[]).length > 0 || "Choose at least one",
    },
  },
  {
    name: "description",
    label: "Description",
    type: "textarea",
    isOptional: true,
    rules: TEXT_RULES,
  },
  {
    name: "config",
    label: "Gateway keys as JSON",
    type: "textarea",
    isOptional: true,
    placeholder: '{ "appKey": "…", "appSecret": "…" }',
    helper:
      "Saved keys are never shown here. Leave it empty to keep them, or to use the keys of the server.",
    rules: {
      validate: (value) =>
        isJsonObject(value as string) || "This is not a JSON object",
    },
  },
  {
    name: "sequence",
    label: "Position",
    type: "number",
    helper: "Lower numbers come first at checkout",
  },
  { name: "is_test", label: "Test mode", type: "checkbox" },
  {
    name: "is_recurring",
    label: "Charges again each period",
    type: "checkbox",
  },
  { name: "is_active", label: "Active", type: "checkbox" },
];

const PaymentMethodFormModal = ({
  method,
  isOpen,
  setIsOpen,
}: PaymentMethodFormModalProps) => {
  return (
    <RecordFormModal
      noun="payment method"
      record={method}
      toForm={toForm}
      fields={FIELDS}
      save={({ config, ...data }, id) => {
        const payload = {
          ...data,
          config: config ? JSON.parse(config) : undefined,
        };
        return id
          ? updatePaymentMethod(id, payload)
          : createPaymentMethod(payload);
      }}
      queryKeys={["payment-methods"]}
      isOpen={isOpen}
      setIsOpen={setIsOpen}
    />
  );
};

export default PaymentMethodFormModal;
