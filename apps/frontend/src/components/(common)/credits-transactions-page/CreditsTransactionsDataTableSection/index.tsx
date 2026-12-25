"use client";

import RowActions from "@/components/partials/RowActions";
import {
  formatCreditsChange,
  getCreditsSource,
} from "@/components/partials/TransactionDetails";
import TwoLines from "@/components/partials/TwoLines";
import type { TColumn, TState } from "@/components/ui/DataTable";
import DataTable from "@/components/ui/DataTable";
import type { TCreditsTransaction } from "@/types/credits-transaction.type";
import { formatDateTime } from "@/utils/format";
import { Eye } from "lucide-react";

type CreditsTransactionsDataTableSectionProps = {
  data?: TCreditsTransaction[];
  isLoading: boolean;
  isError?: boolean;
  onView: (row: TCreditsTransaction) => void;
  state?: TState;
};

const CreditsTransactionsDataTableSection = ({
  data = [],
  isLoading,
  isError,
  onView,
  state,
}: CreditsTransactionsDataTableSectionProps) => {
  const columns: TColumn<TCreditsTransaction>[] = [
    {
      name: "User",
      field: "email",
      isSortable: true,
      cell: ({ row }) => <TwoLines title={row.email ?? "—"} />,
    },
    {
      name: "Credits",
      field: "credits",
      isSortable: true,
      cell: ({ row }) => (
        <span className="font-medium">{formatCreditsChange(row)}</span>
      ),
    },
    {
      name: "Source",
      field: "type",
      isSortable: true,
      cell: ({ row }) => getCreditsSource(row),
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

export default CreditsTransactionsDataTableSection;
