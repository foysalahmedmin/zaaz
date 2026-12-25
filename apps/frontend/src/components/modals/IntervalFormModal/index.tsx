"use client";

import RecordFormModal, {
  type TFormField,
  NAME_RULES,
  TEXT_RULES,
} from "@/components/partials/RecordFormModal";
import { createInterval, updateInterval } from "@/services/interval.service";
import type { TInterval } from "@/types/interval.type";

type IntervalFormModalProps = {
  /** Without it the form creates a new one. */
  interval?: TInterval | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const toForm = (interval?: TInterval | null) => ({
  name: interval?.name ?? "",
  duration: interval?.duration ?? 30,
  description: interval?.description ?? "",
  sequence: interval?.sequence ?? 0,
  is_active: interval?.is_active ?? true,
});

type TForm = ReturnType<typeof toForm>;

const FIELDS: TFormField<TForm>[] = [
  { name: "name", label: "Name", rules: NAME_RULES },
  {
    name: "duration",
    label: "Days",
    type: "number",
    rules: { min: { value: 1, message: "Enter 1 or more" } },
  },
  {
    name: "description",
    label: "Description",
    type: "textarea",
    isOptional: true,
    rules: TEXT_RULES,
  },
  {
    name: "sequence",
    label: "Position",
    type: "number",
    helper: "Lower numbers come first",
  },
  { name: "is_active", label: "Active", type: "checkbox" },
];

const IntervalFormModal = ({
  interval,
  isOpen,
  setIsOpen,
}: IntervalFormModalProps) => {
  return (
    <RecordFormModal
      noun="interval"
      record={interval}
      toForm={toForm}
      fields={FIELDS}
      save={(data, id) =>
        id ? updateInterval(id, data) : createInterval(data)
      }
      queryKeys={["intervals"]}
      isOpen={isOpen}
      setIsOpen={setIsOpen}
    />
  );
};

export default IntervalFormModal;
