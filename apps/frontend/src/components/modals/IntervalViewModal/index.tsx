"use client";

import RecordViewModal from "@/components/partials/RecordViewModal";
import { ActiveBadge } from "@/components/ui/Badge";
import { formatDateTime } from "@/utils/format";
import type { TInterval } from "@/types/interval.type";

type IntervalViewModalProps = {
  interval?: TInterval | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const IntervalViewModal = ({
  interval,
  isOpen,
  setIsOpen,
}: IntervalViewModalProps) => {
  if (!interval) return null;

  return (
    <RecordViewModal
      title={interval.name}
      items={[
        { label: "Days", value: interval.duration },
        {
          label: "Status",
          value: <ActiveBadge isActive={interval.is_active} />,
        },
        { label: "Position", value: interval.sequence },
        { label: "Description", value: interval.description, isWide: true },
        { label: "Created", value: formatDateTime(interval.created_at) },
        { label: "Updated", value: formatDateTime(interval.updated_at) },
      ]}
      isOpen={isOpen}
      setIsOpen={setIsOpen}
    />
  );
};

export default IntervalViewModal;
