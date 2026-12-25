"use client";

import CreditsTransactionsDataTableSection from "@/components/(common)/credits-transactions-page/CreditsTransactionsDataTableSection";
import CreditsTransactionsStatisticsSection from "@/components/(common)/credits-transactions-page/CreditsTransactionsStatisticsSection";
import CreditsTransactionViewModal from "@/components/modals/CreditsTransactionViewModal";
import ListFilters from "@/components/partials/ListFilters";
import PageHeader from "@/components/sections/PageHeader";
import { Card } from "@/components/ui/Card";
import useList from "@/hooks/states/useList";
import useRecordDialog from "@/hooks/states/useRecordDialog";
import { fetchCreditsTransactions } from "@/services/credits-transaction.service";
import type { TCreditsTransaction } from "@/types/credits-transaction.type";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

const CreditsTransactionsPage = () => {
  const list = useList();

  const view = useRecordDialog<TCreditsTransaction>();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["credits-transactions", list.params],
    queryFn: () => fetchCreditsTransactions(list.params),
    placeholderData: keepPreviousData,
  });

  return (
    <main className="space-y-6">
      <PageHeader name="Credits Transactions" />
      <CreditsTransactionsStatisticsSection meta={data?.meta} />
      <ListFilters
        list={list}
        fields={[
          {
            name: "type",
            label: "Type",
            options: [
              ["increase", "Added"],
              ["decrease", "Spent"],
            ],
          },
          {
            name: "increase_source",
            label: "Added by",
            options: [
              ["payment", "Payment"],
              ["bonus", "Bonus"],
            ],
          },
        ]}
      />
      <Card>
        <Card.Content>
          <CreditsTransactionsDataTableSection
            data={data?.data}
            isLoading={isLoading}
            isError={isError}
            onView={view.open}
            state={{ ...list.table, total: data?.meta?.total }}
          />
        </Card.Content>
      </Card>

      <CreditsTransactionViewModal
        default={view.record}
        isOpen={view.isOpen}
        setIsOpen={view.setIsOpen}
      />
    </main>
  );
};

export default CreditsTransactionsPage;
