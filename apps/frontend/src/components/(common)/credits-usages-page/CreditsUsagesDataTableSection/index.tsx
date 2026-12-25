"use client";

import RowActions from "@/components/partials/RowActions";
import TwoLines from "@/components/partials/TwoLines";
import type { TColumn, TState } from "@/components/ui/DataTable";
import DataTable from "@/components/ui/DataTable";
import type { TCreditsUsage } from "@/types/credits-usage.type";
import { formatDateTime, formatNumber } from "@/utils/format";
import { Eye } from "lucide-react";

type CreditsUsagesDataTableSectionProps = {
  data?: TCreditsUsage[];
  isLoading: boolean;
  isError?: boolean;
  onView: (row: TCreditsUsage) => void;
  state?: TState;
};

const CreditsUsagesDataTableSection = ({
  data = [],
  isLoading,
  isError,
  onView,
  state,
}: CreditsUsagesDataTableSectionProps) => {
  const columns: TColumn<TCreditsUsage>[] = [
    {
      name: "User",
      field: "email",
      isSortable: true,
      cell: ({ row }) => (
        <TwoLines title={row.email ?? "—"} text={row.usage_key} />
      ),
    },
    {
      name: "AI model",
      field: "ai_model",
      isSortable: true,
      cell: ({ row }) => row.ai_model ?? "—",
    },
    {
      name: "Tokens",
      field: "input_tokens",
      isSortable: true,
      cell: ({ row }) => (
        <TwoLines
          title={`${formatNumber(row.input_tokens)} in`}
          text={`${formatNumber(row.output_tokens)} out`}
        />
      ),
    },
    {
      name: "Credits charged",
      field: "credits",
      isSortable: true,
      cell: ({ row }) => (
        <span className="font-medium">{formatNumber(row.credits)}</span>
      ),
    },
    {
      name: "Profit",
      field: "profit_credits",
      isSortable: true,
      cell: ({ row }) =>
        formatNumber((row.profit_credits ?? 0) + (row.rounding_credits ?? 0)),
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
          actions={[{ label: "View", icon: Eye, onClick: () => onView(row) }]}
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

export default CreditsUsagesDataTableSection;
