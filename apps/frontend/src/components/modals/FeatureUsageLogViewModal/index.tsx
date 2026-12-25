"use client";

import RecordViewModal from "@/components/partials/RecordViewModal";
import { Badge } from "@/components/ui/Badge";
import type { TFeatureUsageLog } from "@/types/feature-usage-log.type";
import { formatDateTime } from "@/utils/format";
import getRefName from "@/utils/getRefName";

type FeatureUsageLogViewModalProps = {
  log?: TFeatureUsageLog | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const FeatureUsageLogViewModal = ({
  log,
  isOpen,
  setIsOpen,
}: FeatureUsageLogViewModalProps) => {
  if (!log) return null;

  const { feature_endpoint: endpoint } = log;
  const parts = [
    ["Path values", log.params],
    ["Query", log.query],
    ["Request body", log.payload],
    ["Response", log.response],
  ] as const;

  return (
    <RecordViewModal
      title={getRefName(endpoint) ?? "Usage log"}
      items={[
        {
          label: "Feature",
          value: typeof endpoint === "object" && endpoint?.feature?.name,
        },
        { label: "User", value: log.email },
        {
          label: "Result",
          value: (
            <Badge tone={log.status === "success" ? "success" : "danger"}>
              {log.status === "success" ? "Succeeded" : "Failed"}, {log.code}
            </Badge>
          ),
        },
        { label: "Created", value: formatDateTime(log.created_at) },
        {
          label: "Request",
          value: (
            <code className="text-xs">
              {log.method} {log.endpoint}
            </code>
          ),
          isWide: true,
        },
        {
          label: "Usage key",
          value: log.usage_key && (
            <code className="text-xs">{log.usage_key}</code>
          ),
          isWide: true,
        },
      ]}
      isOpen={isOpen}
      setIsOpen={setIsOpen}
    >
      {parts.map(
        ([title, value]) =>
          value &&
          Object.keys(value).length > 0 && (
            <div key={title}>
              <h3 className="text-muted-foreground mb-1 text-sm">{title}</h3>
              <pre className="bg-muted max-h-64 overflow-auto rounded-md p-3 text-xs">
                {JSON.stringify(value, null, 2)}
              </pre>
            </div>
          ),
      )}
    </RecordViewModal>
  );
};

export default FeatureUsageLogViewModal;
