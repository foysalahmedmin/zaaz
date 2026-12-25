"use client";

import RowActions from "@/components/partials/RowActions";
import { ActiveBadge } from "@/components/ui/Badge";
import type { TColumn, TState } from "@/components/ui/DataTable";
import DataTable from "@/components/ui/DataTable";
import type { TCreditsProfit } from "@/types/credits-profit.type";
import { formatDate } from "@/utils/format";
import { Eye, Pencil, Trash2 } from "lucide-react";

type CreditsProfitsDataTableSectionProps = {
  data?: TCreditsProfit[];
  isLoading: boolean;
  isError?: boolean;
  onEdit: (row: TCreditsProfit) => void;
  onDelete: (row: TCreditsProfit) => void;
  state?: TState;
};

const CreditsProfitsDataTableSection = ({
  data = [],
  isLoading,
  isError,
  onEdit,
  onDelete,
  state,
}: CreditsProfitsDataTableSectionProps) => {
  const columns: TColumn<TCreditsProfit>[] = [
    {
      name: "Name",
      field: "name",
      isSortable: true,
      cell: ({ row }) => <span className="font-medium">{row.name}</span>,
    },
    {
      name: "Percentage",
      field: "percentage",
      isSortable: true,
      cell: ({ row }) => `${row.percentage}%`,
    },
    {
      name: "Status",
      field: "is_active",
      isSortable: true,
      cell: ({ row }) => <ActiveBadge isActive={row.is_active} />,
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
            {
              label: "View",
              icon: Eye,
              href: `/admin/credits-profits/${row._id}`,
            },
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

export default CreditsProfitsDataTableSection;
