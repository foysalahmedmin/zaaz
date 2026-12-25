"use client";

import RecordFormModal, {
  type TFormField,
  NAME_RULES,
} from "@/components/partials/RecordFormModal";
import {
  createCreditsProfit,
  updateCreditsProfit,
} from "@/services/credits-profit.service";
import type { TCreditsProfit } from "@/types/credits-profit.type";

type CreditsProfitFormModalProps = {
  /** Without it the form creates a new one. */
  profit?: TCreditsProfit | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const toForm = (profit?: TCreditsProfit | null) => ({
  name: profit?.name ?? "",
  percentage: profit?.percentage ?? NaN,
  is_active: profit?.is_active ?? true,
});

type TForm = ReturnType<typeof toForm>;

const FIELDS: TFormField<TForm>[] = [
  { name: "name", label: "Name", rules: NAME_RULES },
  {
    name: "percentage",
    label: "Percentage",
    type: "number",
    step: "0.01",
    helper: "Added on top of what the AI model costs",
    rules: { max: { value: 100, message: "Enter 100 or less" } },
  },
  { name: "is_active", label: "Active", type: "checkbox" },
];

const CreditsProfitFormModal = ({
  profit,
  isOpen,
  setIsOpen,
}: CreditsProfitFormModalProps) => {
  return (
    <RecordFormModal
      noun="profit rate"
      record={profit}
      toForm={toForm}
      fields={FIELDS}
      save={(data, id) =>
        id ? updateCreditsProfit(id, data) : createCreditsProfit(data)
      }
      queryKeys={["credits-profits"]}
      isOpen={isOpen}
      setIsOpen={setIsOpen}
    />
  );
};

export default CreditsProfitFormModal;
