"use client";

import RecordViewModal from "@/components/partials/RecordViewModal";
import {
  formatDateTime,
  formatNumber,
  formatPrice,
  formatTokenPrice,
} from "@/utils/format";
import type { TCreditsUsage } from "@/types/credits-usage.type";

type CreditsUsageViewModalProps = {
  usage?: TCreditsUsage | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const CreditsUsageViewModal = ({
  usage,
  isOpen,
  setIsOpen,
}: CreditsUsageViewModalProps) => {
  if (!usage) return null;

  return (
    <RecordViewModal
      title={"Credits usage"}
      items={[
        { label: "User", value: usage.email },
        { label: "Created", value: formatDateTime(usage.created_at) },
        { label: "AI model", value: usage.ai_model },
        {
          label: "Usage key",
          value: <code className="text-xs">{usage.usage_key}</code>,
        },
        {
          label: "Input tokens",
          value: `${formatNumber(usage.input_tokens)} at ${formatTokenPrice(usage.input_token_price)} per 1M`,
        },
        {
          label: "Output tokens",
          value: `${formatNumber(usage.output_tokens)} at ${formatTokenPrice(usage.output_token_price)} per 1M`,
        },
        {
          label: "Cost",
          // The backend counts the profit as a part of the cost
          value: `${formatNumber((usage.cost_credits ?? 0) - (usage.profit_credits ?? 0))} credits`,
        },
        {
          label: "Profit",
          value: `${formatNumber(usage.profit_credits)} credits (${usage.profit_credits_percentage ?? 0}%)`,
        },
        {
          label: "Rounding",
          value: `${formatNumber(usage.rounding_credits)} credits`,
        },
        {
          label: "Charged",
          value: `${formatNumber(usage.credits)} credits (${formatPrice(usage.price)})`,
        },
      ]}
      isOpen={isOpen}
      setIsOpen={setIsOpen}
    />
  );
};

export default CreditsUsageViewModal;
