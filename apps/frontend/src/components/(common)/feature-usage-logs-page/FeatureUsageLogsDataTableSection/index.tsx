"use client";

import RowActions from "@/components/partials/RowActions";
import TwoLines from "@/components/partials/TwoLines";
import { Badge } from "@/components/ui/Badge";
import type { TColumn, TState } from "@/components/ui/DataTable";
import DataTable from "@/components/ui/DataTable";
import type { TFeatureUsageLog } from "@/types/feature-usage-log.type";
import { formatDateTime } from "@/utils/format";
import getRefName from "@/utils/getRefName";
import { Eye, Trash2 } from "lucide-react";

type FeatureUsageLogsDataTableSectionProps = {
  data?: TFeatureUsageLog[];
  isLoading: boolean;
  isError?: boolean;
  onView: (row: TFeatureUsageLog) => void;
  onDelete: (row: TFeatureUsageLog) => void;
  state?: TState;
};

const FeatureUsageLogsDataTableSection = ({
  data = [],
  isLoading,
  isError,
  onView,
  onDelete,
  state,
}: FeatureUsageLogsDataTableSectionProps) => {
  const columns: TColumn<TFeatureUsageLog>[] = [
    {
      name: "Feature",
      field: "feature_endpoint",
      cell: ({ row: { feature_endpoint: endpoint } }) => (
        <TwoLines
          title={
            (typeof endpoint === "object" && endpoint?.feature?.name) || "—"
          }
          text={getRefName(endpoint)}
        />
      ),
    },
    {
      name: "Request",
      field: "endpoint",
      isSortable: true,
      cell: ({ row }) => (
        <code className="block max-w-xs truncate text-xs">
          {row.method} {row.endpoint}
        </code>
      ),
    },
    {
      name: "Result",
      field: "status",
      isSortable: true,
      cell: ({ row }) => (
        <Badge tone={row.status === "success" ? "success" : "danger"}>
          {row.status === "success" ? "Succeeded" : "Failed"}, {row.code}
        </Badge>
      ),
    },
    {
      name: "User",
      field: "email",
      isSortable: true,
      cell: ({ row }) => row.email ?? "—",
    },
    {
      name: "Created",
      field: "created_at",
      isSortable: true,
      cell: ({ row }) => formatDateTime(row.created_at),
    },
    {
      name: "Actions",
      field: "_id",
      cell: ({ row }) => (
        <RowActions
          actions={[
            {
              label: "View",
              icon: Eye,
              onClick: () => onView(row),
            },
            {
              label: "Delete",
              icon: Trash2,
              onClick: () => onDelete(row),
              isDanger: true,
            },
          ]}
        />
      ),
    },
  ];

  return (
    <DataTable
      status={isLoading ? "loading" : isError ? "error" : "success"}
      columns={columns}
      data={data}
      state={state}
    />
  );
};

export default FeatureUsageLogsDataTableSection;
