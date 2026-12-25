"use client";

import DetailsState from "@/components/partials/DetailsState";
import { PaymentTransactionDetails } from "@/components/partials/TransactionDetails";
import PageHeader from "@/components/sections/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import useAlert from "@/hooks/ui/useAlert";
import {
  fetchPaymentTransaction,
  initiateRefund,
  verifyPayment,
} from "@/services/payment-transaction.service";
import { formatPrice } from "@/utils/format";
import getErrorMessage from "@/utils/getErrorMessage";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { toast } from "react-toastify";

const PaymentTransactionsDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const confirm = useAlert();
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["payment-transactions", id],
    queryFn: () => fetchPaymentTransaction(id),
  });

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ["payment-transactions"] });

  const verification = useMutation({
    mutationFn: () => verifyPayment(id),
    onSuccess: ({ data }) => {
      toast.info(`The gateway says: ${data?.status}`);
      refresh();
    },
    onError: (error) =>
      toast.error(getErrorMessage(error, "The gateway could not be asked.")),
  });

  const refund = useMutation({
    mutationFn: () => initiateRefund(id),
    onSuccess: () => {
      toast.success("Payment refunded");
      refresh();
    },
    onError: (error) =>
      toast.error(getErrorMessage(error, "The refund did not work.")),
  });

  const transaction = data?.data;
  if (!transaction) {
    return <DetailsState isLoading={isLoading} error={error} name="payment" />;
  }

  const onRefund = async () => {
    const ok = await confirm({
      title: "Refund this payment?",
      message: `The gateway sends ${formatPrice(transaction.amount, transaction.currency)} back to the customer and the credits leave the wallet. This cannot be undone.`,
      confirmText: "Refund",
      cancelText: "Cancel",
    });
    if (ok) refund.mutate();
  };

  return (
    <main className="space-y-6">
      <PageHeader
        name="Payment"
        description={transaction.customer_email || transaction.email}
        slot={
          transaction.status === "success" ? (
            <Button
              variant="outline"
              onClick={onRefund}
              isLoading={refund.isPending}
            >
              Refund
            </Button>
          ) : transaction.status === "pending" ? (
            <Button
              variant="outline"
              onClick={() => verification.mutate()}
              isLoading={verification.isPending}
            >
              Check with the gateway
            </Button>
          ) : null
        }
      />

      <Card>
        <Card.Content>
          <PaymentTransactionDetails
            transaction={transaction}
            isAdmin
            className="lg:grid-cols-3"
          />
        </Card.Content>
      </Card>
    </main>
  );
};

export default PaymentTransactionsDetailsPage;
