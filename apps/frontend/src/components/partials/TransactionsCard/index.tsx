"use client";

import CreditsTransactionViewModal from "@/components/modals/CreditsTransactionViewModal";
import PackageTransactionViewModal from "@/components/modals/PackageTransactionViewModal";
import PaymentTransactionViewModal from "@/components/modals/PaymentTransactionViewModal";
import {
  formatCreditsChange,
  getCreditsSource,
  PaymentStatusBadge,
} from "@/components/partials/TransactionDetails";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Pagination } from "@/components/ui/Pagination";
import { Tabs } from "@/components/ui/Tabs";
import {
  fetchCreditsTransactions,
  fetchSelfCreditsTransactions,
} from "@/services/credits-transaction.service";
import {
  fetchPackageTransactions,
  fetchSelfPackageTransactions,
  type TPackageTransaction,
} from "@/services/package-transaction.service";
import {
  fetchPaymentTransactions,
  fetchSelfPaymentTransactions,
} from "@/services/payment-transaction.service";
import type { TCreditsTransaction } from "@/types/credits-transaction.type";
import type { TPaymentTransaction } from "@/types/payment-transaction.type";
import type { TResponse } from "@/types/response.type";
import { formatDate, formatNumber, formatPrice } from "@/utils/format";
import getRefName from "@/utils/getRefName";
import { useQuery } from "@tanstack/react-query";
import { Eye, Loader2 } from "lucide-react";
import React, { useState, type ReactNode } from "react";

type ListProps<T> = {
  queryKey: string;
  userId?: string;
  fetchRows: (query: Record<string, unknown>) => Promise<TResponse<T[]>>;
  empty: string;
  renderTitle: (row: T) => ReactNode;
  renderNote: (row: T) => ReactNode;
  renderBadge?: (row: T) => ReactNode;
  onView: (row: T) => void;
};

const TransactionList = <T extends { _id: string; created_at?: string }>({
  queryKey,
  userId,
  fetchRows,
  empty,
  renderTitle,
  renderNote,
  renderBadge,
  onView,
}: ListProps<T>) => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const { data, isLoading, isError } = useQuery({
    queryKey: [queryKey, userId ?? "self", page, limit],
    queryFn: () =>
      fetchRows({
        ...(userId && { user: userId }),
        sort: "-created_at",
        page,
        limit,
      }),
  });
  const rows = data?.data ?? [];

  if (rows.length === 0) {
    return (
      <div className="text-muted-foreground flex min-h-40 items-center justify-center text-sm">
        {isLoading ? (
          <Loader2 className="size-6 animate-spin" />
        ) : isError ? (
          "The list could not be loaded."
        ) : (
          empty
        )}
      </div>
    );
  }

  return (
    <>
      <ul className="divide-y">
        {rows.map((row) => (
          <li key={row._id} className="flex items-center gap-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium tabular-nums">
                {renderTitle(row)}
              </p>
              <p className="text-muted-foreground truncate text-sm">
                {renderNote(row)}
              </p>
            </div>
            {renderBadge?.(row)}
            <span className="text-muted-foreground w-24 text-end text-sm tabular-nums">
              {formatDate(row.created_at)}
            </span>
            <Button
              variant="outline"
              size="sm"
              shape="icon"
              onClick={() => onView(row)}
              aria-label="View details"
            >
              <Eye className="size-4" />
            </Button>
          </li>
        ))}
      </ul>
      <Pagination
        className="border-t px-0 pt-4 pb-0"
        total={data?.meta?.total ?? 0}
        limit={limit}
        page={page}
        setLimit={setLimit}
        setPage={setPage}
      />
    </>
  );
};

/** Every transaction of one user, or of the signed-in user without an id. */
const TransactionsCard: React.FC<{ userId?: string }> = ({ userId }) => {
  const [payment, setPayment] = useState<TPaymentTransaction | null>(null);
  const [credits, setCredits] = useState<TCreditsTransaction | null>(null);
  const [pkg, setPackage] = useState<TPackageTransaction | null>(null);

  return (
    <Card>
      <Card.Header className="pb-2 md:pb-2">
        <Card.Title>Transactions</Card.Title>
      </Card.Header>
      <Card.Content className="pt-0 md:pt-0">
        <Tabs defaultValue="payments">
          <Tabs.List className="mb-2">
            <Tabs.Trigger value="payments">Payments</Tabs.Trigger>
            <Tabs.Trigger value="packages">Packages</Tabs.Trigger>
            <Tabs.Trigger value="credits">Credits</Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content>
            <Tabs.Item value="payments">
              <TransactionList<TPaymentTransaction>
                queryKey="payment-transactions"
                userId={userId}
                fetchRows={
                  userId
                    ? fetchPaymentTransactions
                    : fetchSelfPaymentTransactions
                }
                empty="No payments yet"
                renderTitle={({ amount, currency }) =>
                  formatPrice(amount, currency)
                }
                renderNote={({ package: item, payment_method }) =>
                  [getRefName(item), getRefName(payment_method)]
                    .filter(Boolean)
                    .join(", ")
                }
                renderBadge={({ status }) => (
                  <PaymentStatusBadge status={status} />
                )}
                onView={setPayment}
              />
            </Tabs.Item>
            <Tabs.Item value="packages">
              <TransactionList<TPackageTransaction>
                queryKey="package-transactions"
                userId={userId}
                fetchRows={
                  userId
                    ? fetchPackageTransactions
                    : fetchSelfPackageTransactions
                }
                empty="No packages yet"
                renderTitle={({ package: item, interval }) =>
                  [getRefName(item), getRefName(interval)]
                    .filter(Boolean)
                    .join(", ")
                }
                renderNote={({ credits: amount, increase_source }) =>
                  `+${formatNumber(amount)} credits, ${increase_source}`
                }
                onView={setPackage}
              />
            </Tabs.Item>
            <Tabs.Item value="credits">
              <TransactionList<TCreditsTransaction>
                queryKey="credits-transactions"
                userId={userId}
                fetchRows={
                  userId
                    ? fetchCreditsTransactions
                    : fetchSelfCreditsTransactions
                }
                empty="No credits added or used yet"
                renderTitle={formatCreditsChange}
                renderNote={getCreditsSource}
                onView={setCredits}
              />
            </Tabs.Item>
          </Tabs.Content>
        </Tabs>
      </Card.Content>

      <PaymentTransactionViewModal
        default={payment}
        isOpen={Boolean(payment)}
        setIsOpen={(value) => !value && setPayment(null)}
        isAdmin={Boolean(userId)}
      />
      <PackageTransactionViewModal
        default={pkg}
        isOpen={Boolean(pkg)}
        setIsOpen={(value) => !value && setPackage(null)}
        isAdmin={Boolean(userId)}
      />
      <CreditsTransactionViewModal
        default={credits}
        isOpen={Boolean(credits)}
        setIsOpen={(value) => !value && setCredits(null)}
        isAdmin={Boolean(userId)}
      />
    </Card>
  );
};

export default TransactionsCard;
