"use client";

import RecordFormModal, {
  type TFormField,
} from "@/components/partials/RecordFormModal";
import { createAiModel, updateAiModel } from "@/services/ai-model.service";
import { toMillionPrice, toTokenPrice } from "@/utils/format";
import type { TAiModel } from "@/types/ai-model.type";

type AiModelFormModalProps = {
  /** Without it the form creates a new one. */
  model?: TAiModel | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const toForm = (model?: TAiModel | null) => ({
  name: model?.name ?? "",
  value: model?.value ?? "",
  provider: model?.provider ?? "",
  // An empty field for a new model: 0 would make it free without a warning
  input_price: model ? toMillionPrice(model.input_token_price) : NaN,
  output_price: model ? toMillionPrice(model.output_token_price) : NaN,
  is_active: model?.is_active ?? true,
  is_initial: model?.is_initial ?? false,
});

type TForm = ReturnType<typeof toForm>;

const FIELDS: TFormField<TForm>[] = [
  { name: "name", label: "Name", placeholder: "GPT-4o mini" },
  {
    name: "value",
    label: "Model ID",
    placeholder: "gpt-4o-mini",
    helper: "Exactly as the services report it",
  },
  { name: "provider", label: "Provider", placeholder: "OpenAI" },
  {
    name: "input_price",
    label: "Input, USD per 1M tokens",
    type: "number",
    step: "any",
  },
  {
    name: "output_price",
    label: "Output, USD per 1M tokens",
    type: "number",
    step: "any",
  },
  { name: "is_active", label: "Active", type: "checkbox" },
  {
    name: "is_initial",
    label: "Default model",
    type: "checkbox",
    helper: "Used when a service reports an unknown model",
  },
];

const AiModelFormModal = ({
  model,
  isOpen,
  setIsOpen,
}: AiModelFormModalProps) => {
  return (
    <RecordFormModal
      noun="AI model"
      record={model}
      toForm={toForm}
      fields={FIELDS}
      save={({ input_price, output_price, ...data }, id) => {
        const payload = {
          ...data,
          input_token_price: toTokenPrice(input_price),
          output_token_price: toTokenPrice(output_price),
        };
        return id ? updateAiModel(id, payload) : createAiModel(payload);
      }}
      queryKeys={["ai-models"]}
      isOpen={isOpen}
      setIsOpen={setIsOpen}
    />
  );
};

export default AiModelFormModal;
