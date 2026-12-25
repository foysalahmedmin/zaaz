"use client";

import RowActions from "@/components/partials/RowActions";

import type { TColumn } from "@/components/ui/DataTable";
import DataTable from "@/components/ui/DataTable";
import type { TPackageHistory } from "@/types/package-history.type";
import { formatDateTime, formatPrice } from "@/utils/format";
import { Eye } from "lucide-react";
import React from "react";

type PackageHistoriesDataTableSectionProps = {
  data?: TPackageHistory[];
  isLoading: boolean;
  isError: boolean;
  onView: (row: TPackageHistory) => void;
};

const PackageHistoriesDataTableSection: React.FC<
  PackageHistoriesDataTableSectionProps
> = ({ data = [], isLoading, isError, onView }) => {
  const columns: TColumn<TPackageHistory>[] = [
    {
      name: "Saved",
      field: "created_at",
      isSortable: true,
      cell: ({ row }) => formatDateTime(row.created_at),
    },
    { name: "Name", field: "name", isSortable: true, isSearchable: true },
    {
      name: "Main price",
      field: "prices",
      cell: ({ row }) => {
        const main = row.prices.find(({ is_initial }) => is_initial);
        return main
          ? `${formatPrice(main.price)}, ${main.interval?.name ?? "—"}`
          : "—";
      },
    },
    {
      name: "Features",
      field: "features",
      cell: ({ row }) => row.features.length,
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
    <div>
      <DataTable
        status={isLoading ? "loading" : isError ? "error" : "success"}
        columns={columns}
        data={data || []}
      />
    </div>
  );
};

export default PackageHistoriesDataTableSection;
