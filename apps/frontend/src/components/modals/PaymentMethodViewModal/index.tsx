"use client";

import RecordViewModal from "@/components/partials/RecordViewModal";
import { ActiveBadge } from "@/components/ui/Badge";
import { formatDateTime } from "@/utils/format";
import type { TPaymentMethod } from "@/types/payment-method.type";

type PaymentMethodViewModalProps = {
  method?: TPaymentMethod | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const PaymentMethodViewModal = ({
  method,
  isOpen,
  setIsOpen,
}: PaymentMethodViewModalProps) => {
  if (!method) return null;

  return (
    <RecordViewModal
      title={method.name}
      items={[
        {
          label: "Gateway",
          value: <code className="text-xs">{method.value}</code>,
        },
        { label: "Currencies", value: method.currencies.join(", ") },
        { label: "Mode", value: method.is_test ? "Test" : "Live" },
        {
          label: "Charges",
          value: method.is_recurring ? "Again each period" : "Once",
        },
        { label: "Status", value: <ActiveBadge isActive={method.is_active} /> },
        { label: "Position", value: method.sequence },
        { label: "Description", value: method.description, isWide: true },
        { label: "Created", value: formatDateTime(method.created_at) },
        { label: "Updated", value: formatDateTime(method.updated_at) },
      ]}
      isOpen={isOpen}
      setIsOpen={setIsOpen}
    />
  );
};

export default PaymentMethodViewModal;
