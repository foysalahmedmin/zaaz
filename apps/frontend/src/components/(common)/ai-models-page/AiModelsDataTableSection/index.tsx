"use client";

import RowActions from "@/components/partials/RowActions";
import TwoLines from "@/components/partials/TwoLines";
import { ActiveBadge } from "@/components/ui/Badge";
import type { TColumn, TState } from "@/components/ui/DataTable";
import DataTable from "@/components/ui/DataTable";
import { Switch } from "@/components/ui/Switch";
import type { TAiModel } from "@/types/ai-model.type";
import { formatTokenPrice } from "@/utils/format";
import { Eye, History, Pencil, Trash2 } from "lucide-react";

type AiModelsDataTableSectionProps = {
  data?: TAiModel[];
  isLoading: boolean;
  isError?: boolean;
  onEdit: (row: TAiModel) => void;
  onDelete: (row: TAiModel) => void;
  onHistory: (row: TAiModel) => void;
  onView: (row: TAiModel) => void;
  onToggleInitial: (row: TAiModel, is_initial: boolean) => void;
  state?: TState;
};

const AiModelsDataTableSection = ({
  data = [],
  isLoading,
  isError,
  onEdit,
  onDelete,
  onHistory,
  onView,
  onToggleInitial,
  state,
}: AiModelsDataTableSectionProps) => {
  const columns: TColumn<TAiModel>[] = [
    {
      name: "Name",
      field: "name",
      isSortable: true,
      cell: ({ row }) => <TwoLines title={row.name} text={row.provider} />,
    },
    {
      name: "Model ID",
      field: "value",
      isSortable: true,
      cell: ({ row }) => <code className="text-xs">{row.value}</code>,
    },
    {
      name: "Input, 1M tokens",
      field: "input_token_price",
      isSortable: true,
      cell: ({ row }) => formatTokenPrice(row.input_token_price),
    },
    {
      name: "Output, 1M tokens",
      field: "output_token_price",
      isSortable: true,
      cell: ({ row }) => formatTokenPrice(row.output_token_price),
    },
    {
      name: "Status",
      field: "is_active",
      isSortable: true,
      cell: ({ row }) => <ActiveBadge isActive={row.is_active} />,
    },
    {
      name: "Default",
      field: "is_initial",
      isSortable: true,
      cell: ({ row }) => (
        <Switch
          aria-label="Default"
          checked={row.is_initial}
          onChange={(checked) => onToggleInitial(row, checked)}
        />
      ),
    },
    {
      name: "Actions",
      field: "_id",
      cell: ({ row }) => (
        <RowActions
          actions={[
            { label: "History", icon: History, onClick: () => onHistory(row) },
            { label: "View", icon: Eye, onClick: () => onView(row) },
            { label: "Edit", icon: Pencil, onClick: () => onEdit(row) },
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

export default AiModelsDataTableSection;
