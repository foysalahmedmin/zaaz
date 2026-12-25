"use client";

import RecordViewModal from "@/components/partials/RecordViewModal";
import { ActiveBadge } from "@/components/ui/Badge";
import { formatDateTime, formatTokenPrice } from "@/utils/format";
import type { TAiModel } from "@/types/ai-model.type";

type AiModelViewModalProps = {
  model?: TAiModel | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const AiModelViewModal = ({
  model,
  isOpen,
  setIsOpen,
}: AiModelViewModalProps) => {
  if (!model) return null;

  return (
    <RecordViewModal
      title={model.name}
      items={[
        { label: "Provider", value: model.provider },
        {
          label: "Model ID",
          value: <code className="text-xs">{model.value}</code>,
        },
        {
          label: "Input, 1M tokens",
          value: formatTokenPrice(model.input_token_price),
        },
        {
          label: "Output, 1M tokens",
          value: formatTokenPrice(model.output_token_price),
        },
        { label: "Status", value: <ActiveBadge isActive={model.is_active} /> },
        { label: "Default", value: model.is_initial ? "Yes" : "No" },
        { label: "Created", value: formatDateTime(model.created_at) },
        { label: "Updated", value: formatDateTime(model.updated_at) },
      ]}
      isOpen={isOpen}
      setIsOpen={setIsOpen}
    />
  );
};

export default AiModelViewModal;
