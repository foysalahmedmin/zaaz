"use client";

import RowActions from "@/components/partials/RowActions";
import TwoLines from "@/components/partials/TwoLines";
import { ActiveBadge } from "@/components/ui/Badge";
import type { TColumn, TState } from "@/components/ui/DataTable";
import DataTable from "@/components/ui/DataTable";
import type { TCoupon } from "@/types/coupon.type";
import { formatDate, formatPrice } from "@/utils/format";
import { Pencil, Trash2 } from "lucide-react";

type CouponsDataTableSectionProps = {
  data?: TCoupon[];
  isLoading: boolean;
  isError?: boolean;
  onEdit: (row: TCoupon) => void;
  onDelete: (row: TCoupon) => void;
  state?: TState;
};

const CouponsDataTableSection = ({
  data = [],
  isLoading,
  isError,
  onEdit,
  onDelete,
  state,
}: CouponsDataTableSectionProps) => {
  const columns: TColumn<TCoupon>[] = [
    {
      name: "Code",
      field: "code",
      isSortable: true,
      cell: ({ row }) => <span className="font-medium">{row.code}</span>,
    },
    {
      name: "Discount",
      field: "discount_type",
      isSortable: true,
      cell: ({ row }) =>
        row.discount_type === "fixed" ? (
          formatPrice(row.fixed_amount)
        ) : (
          <TwoLines
            title={`${row.discount_value}%`}
            text={
              row.max_discount_amount > 0 &&
              `Up to ${formatPrice(row.max_discount_amount)}`
            }
          />
        ),
    },
    {
      name: "Valid",
      field: "valid_until",
      isSortable: true,
      cell: ({ row }) => (
        <TwoLines
          title={`Until ${formatDate(row.valid_until)}`}
          text={`From ${formatDate(row.valid_from)}`}
        />
      ),
    },
    {
      name: "Used",
      field: "usage_count",
      isSortable: true,
      cell: ({ row }) =>
        row.usage_limit > 0
          ? `${row.usage_count} of ${row.usage_limit}`
          : `${row.usage_count}, no limit`,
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

export default CouponsDataTableSection;
