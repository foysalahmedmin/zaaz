"use client";

import RecordViewModal from "@/components/partials/RecordViewModal";
import { ActiveBadge } from "@/components/ui/Badge";
import { formatDateTime, formatNumber } from "@/utils/format";
import type { TFeatureEndpoint } from "@/types/feature-endpoint.type";

type FeatureEndpointViewModalProps = {
  endpoint?: TFeatureEndpoint | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const FeatureEndpointViewModal = ({
  endpoint,
  isOpen,
  setIsOpen,
}: FeatureEndpointViewModalProps) => {
  if (!endpoint) return null;

  return (
    <RecordViewModal
      title={endpoint.name}
      items={[
        {
          label: "Key",
          value: <code className="text-xs">{endpoint.value}</code>,
        },
        {
          label: "Request",
          value: (
            <code className="text-xs">{`${endpoint.method} ${endpoint.endpoint}`}</code>
          ),
        },
        { label: "Minimum credits", value: formatNumber(endpoint.min_credits) },
        {
          label: "Status",
          value: <ActiveBadge isActive={endpoint.is_active} />,
        },
        { label: "Position", value: endpoint.sequence },
        { label: "Description", value: endpoint.description, isWide: true },
        { label: "Created", value: formatDateTime(endpoint.created_at) },
        { label: "Updated", value: formatDateTime(endpoint.updated_at) },
      ]}
      isOpen={isOpen}
      setIsOpen={setIsOpen}
    />
  );
};

export default FeatureEndpointViewModal;
