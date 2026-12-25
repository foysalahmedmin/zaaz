"use client";

import RowActions from "@/components/partials/RowActions";
import TwoLines from "@/components/partials/TwoLines";
import { Badge } from "@/components/ui/Badge";
import type { TColumn, TState } from "@/components/ui/DataTable";
import DataTable from "@/components/ui/DataTable";
import type { TFeatureFeedback } from "@/types/feature-feedback.type";
import { formatDate } from "@/utils/format";
import { CircleCheck, Eye, Trash2 } from "lucide-react";
import type { BadgeTone } from "@/components/ui/Badge";

type FeatureFeedbacksDataTableSectionProps = {
  data?: TFeatureFeedback[];
  isLoading: boolean;
  isError?: boolean;
  onStatusUpdate: (id: string, status: string) => void;
  onDelete: (id: string) => void;
  onView: (row: TFeatureFeedback) => void;
  state?: TState;
};

const FEEDBACK_TONES: Record<string, BadgeTone> = {
  pending: "warning",
  reviewed: "neutral",
  resolved: "success",
};

export const FeedbackStatusBadge = ({ status }: { status: string }) => (
  <Badge tone={FEEDBACK_TONES[status] ?? "neutral"} className="capitalize">
    {status}
  </Badge>
);

const FeatureFeedbacksDataTableSection = ({
  data = [],
  isLoading,
  isError,
  onStatusUpdate,
  onDelete,
  onView,
  state,
}: FeatureFeedbacksDataTableSectionProps) => {
  const columns: TColumn<TFeatureFeedback>[] = [
    {
      name: "User",
      field: "user",
      cell: ({ row }) => (
        <TwoLines title={row.user?.name ?? "—"} text={row.user?.email} />
      ),
    },
    {
      name: "Feature",
      field: "feature",
      cell: ({ row }) => row.feature?.name ?? "—",
    },
    {
      name: "Feedback",
      field: "comment",
      cell: ({ row }) => (
        <TwoLines
          title={row.comment}
          text={<span className="capitalize">{row.category}</span>}
        />
      ),
    },
    {
      name: "Rating",
      field: "rating",
      isSortable: true,
      cell: ({ row }) => `${row.rating} of 5`,
    },
    {
      name: "Status",
      field: "status",
      isSortable: true,
      cell: ({ row }) => <FeedbackStatusBadge status={row.status} />,
    },
    {
      name: "Created",
      field: "created_at",
      isSortable: true,
      cell: ({ row }) => formatDate(row.created_at),
    },
    {
      name: "Actions",
      field: "_id",
      cell: ({ row }) => (
        <RowActions
          actions={[
            { label: "View", icon: Eye, onClick: () => onView(row) },
            row.status !== "resolved" && {
              label: "Mark as resolved",
              icon: CircleCheck,
              onClick: () => onStatusUpdate(row._id, "resolved"),
            },
            {
              label: "Delete",
              icon: Trash2,
              onClick: () => onDelete(row._id),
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

export default FeatureFeedbacksDataTableSection;
