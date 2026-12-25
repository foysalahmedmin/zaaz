"use client";

import RowActions from "@/components/partials/RowActions";
import { ActiveBadge } from "@/components/ui/Badge";
import type { TColumn, TState } from "@/components/ui/DataTable";
import DataTable from "@/components/ui/DataTable";
import { Switch } from "@/components/ui/Switch";
import type { TBillingSetting } from "@/types/billing-setting.type";
import { formatDate } from "@/utils/format";
import { Eye, History, Pencil, Trash2 } from "lucide-react";

type BillingSettingsDataTableSectionProps = {
  data?: TBillingSetting[];
  isLoading: boolean;
  isError?: boolean;
  onEdit: (row: TBillingSetting) => void;
  onDelete: (row: TBillingSetting) => void;
  onHistory: (row: TBillingSetting) => void;
  onView: (row: TBillingSetting) => void;
  onToggleInitial: (row: TBillingSetting, is_initial: boolean) => void;
  state?: TState;
};

const BillingSettingsDataTableSection = ({
  data = [],
  isLoading,
  isError,
  onEdit,
  onDelete,
  onHistory,
  onView,
  onToggleInitial,
  state,
}: BillingSettingsDataTableSectionProps) => {
  const columns: TColumn<TBillingSetting>[] = [
    {
      name: "Price of one credit",
      field: "credit_price",
      isSortable: true,
      cell: ({ row }) => (
        <span className="font-medium">${row.credit_price}</span>
      ),
    },
    {
      name: "Applied",
      field: "applied_at",
      isSortable: true,
      cell: ({ row }) => formatDate(row.applied_at),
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
      config={{ isViewSearch: false }}
    />
  );
};

export default BillingSettingsDataTableSection;
