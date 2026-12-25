"use client";

import PaymentTransactionsDataTableSection from "@/components/(common)/payment-transactions-page/PaymentTransactionsDataTableSection";
import PaymentTransactionsStatisticsSection from "@/components/(common)/payment-transactions-page/PaymentTransactionsStatisticsSection";
import PaymentTransactionViewModal from "@/components/modals/PaymentTransactionViewModal";
import ListFilters, { toOptions } from "@/components/partials/ListFilters";
import PageHeader from "@/components/sections/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import useList from "@/hooks/states/useList";
import useRecordDialog from "@/hooks/states/useRecordDialog";
import {
  fetchPaymentTransactions,
  reconcilePayments,
} from "@/services/payment-transaction.service";
import type { TPaymentTransaction } from "@/types/payment-transaction.type";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import useListMutation from "@/hooks/utils/useListMutation";
import { fetchPaymentMethods } from "@/services/payment-method.service";
import { RefreshCw } from "lucide-react";

const PaymentTransactionsPage = () => {
  const list = useList();

  const view = useRecordDialog<TPaymentTransaction>();

  const { data: methods } = useQuery({
    queryKey: ["payment-methods", "options"],
    queryFn: () => fetchPaymentMethods({ sort: "name" }),
  });

  const { mutate: reconcile, isPending: isReconciling } = useListMutation({
    run: reconcilePayments,
    done: "Pending payments are being checked",
    queryKeys: [["payment-transactions"]],
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["payment-transactions", list.params],
    queryFn: () => fetchPaymentTransactions(list.params),
    placeholderData: keepPreviousData,
  });

  return (
    <main className="space-y-6">
      <PageHeader
        name="Payment Transactions"
        slot={
          <Button
            variant="outline"
            isLoading={isReconciling}
            onClick={() => reconcile()}
          >
            <RefreshCw className="size-4" /> Check pending payments
          </Button>
        }
      />
      <PaymentTransactionsStatisticsSection meta={data?.meta} />
      <ListFilters
        list={list}
        fields={[
          {
            name: "status",
            label: "Status",
            options: [
              ["pending", "Pending"],
              ["success", "Success"],
              ["failed", "Failed"],
              ["refunded", "Refunded"],
            ],
          },
          {
            name: "payment_method",
            label: "Payment method",
            options: toOptions(methods?.data),
          },
        ]}
      />
      <Card>
        <Card.Content>
          <PaymentTransactionsDataTableSection
            data={data?.data}
            isLoading={isLoading}
            isError={isError}
            onView={view.open}
            state={{ ...list.table, total: data?.meta?.total }}
          />
        </Card.Content>
      </Card>

      <PaymentTransactionViewModal
        default={view.record}
        isOpen={view.isOpen}
        setIsOpen={view.setIsOpen}
      />
    </main>
  );
};

export default PaymentTransactionsPage;
