"use client";

import RowActions from "@/components/partials/RowActions";
import { ActiveBadge } from "@/components/ui/Badge";
import type { TColumn, TState } from "@/components/ui/DataTable";
import DataTable from "@/components/ui/DataTable";
import type { TPackagePrice } from "@/types/package-price.type";
import { formatNumber, formatPrice } from "@/utils/format";
import getRefName from "@/utils/getRefName";
import { Pencil, Trash2 } from "lucide-react";

type PackagePricesDataTableSectionProps = {
  data?: TPackagePrice[];
  isLoading: boolean;
  isError?: boolean;
  onEdit: (row: TPackagePrice) => void;
  onDelete: (row: TPackagePrice) => void;
  state?: TState;
};

const PackagePricesDataTableSection = ({
  data = [],
  isLoading,
  isError,
  onEdit,
  onDelete,
  state,
}: PackagePricesDataTableSectionProps) => {
  const columns: TColumn<TPackagePrice>[] = [
    {
      name: "Package",
      field: "package",
      cell: ({ row }) => (
        <span className="font-medium">{getRefName(row.package) ?? "—"}</span>
      ),
    },
    {
      name: "Interval",
      field: "interval",
      cell: ({ row }) => getRefName(row.interval) ?? "—",
    },
    {
      name: "Price",
      field: "price",
      isSortable: true,
      cell: ({ row }) => formatPrice(row.price),
    },
    {
      name: "Credits",
      field: "credits",
      isSortable: true,
      cell: ({ row }) => formatNumber(row.credits),
    },
    {
      name: "Main",
      field: "is_initial",
      isSortable: true,
      cell: ({ row }) => (row.is_initial ? "Yes" : "No"),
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
      config={{ isViewSearch: false }}
    />
  );
};

export default PackagePricesDataTableSection;
