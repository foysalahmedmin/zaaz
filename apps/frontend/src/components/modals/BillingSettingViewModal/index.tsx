"use client";

import RecordViewModal from "@/components/partials/RecordViewModal";
import { ActiveBadge } from "@/components/ui/Badge";
import { formatDateTime } from "@/utils/format";
import type { TBillingSetting } from "@/types/billing-setting.type";

type BillingSettingViewModalProps = {
  setting?: TBillingSetting | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const BillingSettingViewModal = ({
  setting,
  isOpen,
  setIsOpen,
}: BillingSettingViewModalProps) => {
  if (!setting) return null;

  return (
    <RecordViewModal
      title={"Credit price"}
      items={[
        { label: "Price of one credit", value: `$${setting.credit_price}` },
        { label: "Applied", value: formatDateTime(setting.applied_at) },
        {
          label: "Status",
          value: <ActiveBadge isActive={setting.is_active} />,
        },
        { label: "Default", value: setting.is_initial ? "Yes" : "No" },
        { label: "Created", value: formatDateTime(setting.created_at) },
        { label: "Updated", value: formatDateTime(setting.updated_at) },
      ]}
      isOpen={isOpen}
      setIsOpen={setIsOpen}
    />
  );
};

export default BillingSettingViewModal;
