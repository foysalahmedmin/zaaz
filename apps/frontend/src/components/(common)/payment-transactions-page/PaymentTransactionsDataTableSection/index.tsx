"use client";

import RowActions from "@/components/partials/RowActions";
import { PaymentStatusBadge } from "@/components/partials/TransactionDetails";
import TwoLines from "@/components/partials/TwoLines";
import type { TColumn, TState } from "@/components/ui/DataTable";
import DataTable from "@/components/ui/DataTable";
import type { TPaymentTransaction } from "@/types/payment-transaction.type";
import { formatDateTime, formatPrice } from "@/utils/format";
import getRefName from "@/utils/getRefName";
import { Eye } from "lucide-react";

type PaymentTransactionsDataTableSectionProps = {
  data?: TPaymentTransaction[];
  isLoading: boolean;
  isError?: boolean;
  onView: (row: TPaymentTransaction) => void;
  state?: TState;
};

const PaymentTransactionsDataTableSection = ({
  data = [],
  isLoading,
  isError,
  onView,
  state,
}: PaymentTransactionsDataTableSectionProps) => {
  const columns: TColumn<TPaymentTransaction>[] = [
    {
      name: "User",
      field: "email",
      isSortable: true,
      cell: ({ row }) => (
        <TwoLines
          title={row.email ?? "—"}
          text={row.customer_email !== row.email && row.customer_email}
        />
      ),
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
      name: "Amount",
      field: "amount",
      isSortable: true,
      cell: ({ row }) => (
        <TwoLines
          title={formatPrice(row.amount, row.currency)}
          text={getRefName(row.payment_method)}
        />
      ),
    },
    {
      name: "Gateway transaction",
      field: "gateway_transaction_id",
      isSortable: true,
      cell: ({ row }) => (
        <code className="block max-w-48 truncate text-xs">
          {row.gateway_transaction_id ?? "—"}
        </code>
      ),
    },
    {
      name: "Status",
      field: "status",
      isSortable: true,
      cell: ({ row }) => <PaymentStatusBadge status={row.status} />,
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

export default PaymentTransactionsDataTableSection;
