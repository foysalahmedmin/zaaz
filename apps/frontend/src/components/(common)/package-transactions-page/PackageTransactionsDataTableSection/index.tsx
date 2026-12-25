"use client";

import RowActions from "@/components/partials/RowActions";
import TwoLines from "@/components/partials/TwoLines";
import type { TColumn, TState } from "@/components/ui/DataTable";
import DataTable from "@/components/ui/DataTable";
import type { TPackageTransaction } from "@/services/package-transaction.service";
import { formatDate, formatNumber } from "@/utils/format";
import getRefName from "@/utils/getRefName";
import { Eye, Trash2 } from "lucide-react";

type PackageTransactionsDataTableSectionProps = {
  data?: TPackageTransaction[];
  isLoading: boolean;
  isError?: boolean;
  onView: (row: TPackageTransaction) => void;
  onDelete: (row: TPackageTransaction) => void;
  state?: TState;
};

const PackageTransactionsDataTableSection = ({
  data = [],
  isLoading,
  isError,
  onView,
  onDelete,
  state,
}: PackageTransactionsDataTableSectionProps) => {
  const columns: TColumn<TPackageTransaction>[] = [
    {
      name: "User",
      field: "email",
      isSortable: true,
      cell: ({ row }) => <TwoLines title={row.email ?? "—"} />,
    },
    {
      name: "Package",
      field: "package",
      cell: ({ row }) => (
        <TwoLines
          title={getRefName(row.package) ?? "—"}
          text={getRefName(row.interval)}
        />
      ),
    },
    {
      name: "Credits",
      field: "credits",
      isSortable: true,
      cell: ({ row }) => formatNumber(row.credits),
    },
    {
      name: "Given by",
      field: "increase_source",
      isSortable: true,
      cell: ({ row }) => (
        <span className="capitalize">{row.increase_source}</span>
      ),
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

export default PackageTransactionsDataTableSection;
