"use client";

import DetailsState from "@/components/partials/DetailsState";
import { CreditsTransactionDetails } from "@/components/partials/TransactionDetails";
import PageHeader from "@/components/sections/PageHeader";
import { Card } from "@/components/ui/Card";
import { fetchCreditsTransaction } from "@/services/credits-transaction.service";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";

const CreditsTransactionsDetailsPage = () => {
  const { id } = useParams<{ id: string }>();

  const { data, isLoading, error } = useQuery({
    queryKey: ["credits-transactions", id],
    queryFn: () => fetchCreditsTransaction(id),
  });

  const transaction = data?.data;
  if (!transaction) {
    return (
      <DetailsState isLoading={isLoading} error={error} name="transaction" />
    );
  }

  return (
    <main className="space-y-6">
      <PageHeader name="Credits transaction" description={transaction.email} />
      <Card>
        <Card.Content>
          <CreditsTransactionDetails
            transaction={transaction}
            isAdmin
            className="lg:grid-cols-3"
          />
        </Card.Content>
      </Card>
    </main>
  );
};

export default CreditsTransactionsDetailsPage;
