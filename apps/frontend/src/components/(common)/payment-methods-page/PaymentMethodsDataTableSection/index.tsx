"use client";

import RowActions from "@/components/partials/RowActions";
import TwoLines from "@/components/partials/TwoLines";
import { ActiveBadge, Badge } from "@/components/ui/Badge";
import type { TColumn, TState } from "@/components/ui/DataTable";
import DataTable from "@/components/ui/DataTable";
import type { TPaymentMethod } from "@/types/payment-method.type";
import { Eye, Pencil, Trash2 } from "lucide-react";

type PaymentMethodsDataTableSectionProps = {
  data?: TPaymentMethod[];
  isLoading: boolean;
  isError?: boolean;
  onEdit: (row: TPaymentMethod) => void;
  onDelete: (row: TPaymentMethod) => void;
  onView: (row: TPaymentMethod) => void;
  state?: TState;
};

const PaymentMethodsDataTableSection = ({
  data = [],
  isLoading,
  isError,
  onEdit,
  onDelete,
  onView,
  state,
}: PaymentMethodsDataTableSectionProps) => {
  const columns: TColumn<TPaymentMethod>[] = [
    {
      name: "Name",
      field: "name",
      isSortable: true,
      cell: ({ row }) => <TwoLines title={row.name} text={row.description} />,
    },
    {
      name: "Gateway",
      field: "value",
      isSortable: true,
      cell: ({ row }) => <code className="text-xs">{row.value}</code>,
    },
    {
      name: "Currencies",
      field: "currencies",
      cell: ({ row }) => row.currencies.join(", "),
    },
    { name: "Position", field: "sequence", isSortable: true },
    {
      name: "Mode",
      field: "is_test",
      isSortable: true,
      cell: ({ row }) => (
        <Badge tone={row.is_test ? "warning" : "neutral"}>
          {row.is_test ? "Test" : "Live"}
        </Badge>
      ),
    },
    {
      name: "Status",
      field: "is_active",
      isSortable: true,
      cell: ({ row }) => <ActiveBadge isActive={row.is_active} />,
    },
    {
      name: "Actions",
      field: "_id",
      cell: ({ row }) => (
        <RowActions
          actions={[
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

export default PaymentMethodsDataTableSection;
