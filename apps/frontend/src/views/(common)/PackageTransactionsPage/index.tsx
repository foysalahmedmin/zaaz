"use client";

import PackageTransactionsDataTableSection from "@/components/(common)/package-transactions-page/PackageTransactionsDataTableSection";
import PackageTransactionsStatisticsSection from "@/components/(common)/package-transactions-page/PackageTransactionsStatisticsSection";
import PackageTransactionViewModal from "@/components/modals/PackageTransactionViewModal";
import ListFilters from "@/components/partials/ListFilters";
import PageHeader from "@/components/sections/PageHeader";
import { Card } from "@/components/ui/Card";
import useList from "@/hooks/states/useList";
import useRecordDialog from "@/hooks/states/useRecordDialog";
import useDeleteRecord from "@/hooks/utils/useDeleteRecord";
import {
  fetchPackageTransactions,
  deletePackageTransaction,
} from "@/services/package-transaction.service";
import type { TPackageTransaction } from "@/services/package-transaction.service";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

const PackageTransactionsPage = () => {
  const list = useList();

  const view = useRecordDialog<TPackageTransaction>();

  const deleteRecord = useDeleteRecord({
    noun: "package transaction",
    remove: deletePackageTransaction,
    queryKey: "package-transactions",
    message:
      "The credits it gave are taken back from the wallet. Restoring it from the recycle bin gives them again.",
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["package-transactions", list.params],
    queryFn: () => fetchPackageTransactions(list.params),
    placeholderData: keepPreviousData,
  });

  return (
    <main className="space-y-6">
      <PageHeader name="Package Transactions" />
      <PackageTransactionsStatisticsSection meta={data?.meta} />
      <ListFilters
        list={list}
        fields={[
          {
            name: "increase_source",
            label: "Given by",
            options: [
              ["payment", "Payment"],
              ["bonus", "Bonus"],
            ],
          },
        ]}
      />
      <Card>
        <Card.Content>
          <PackageTransactionsDataTableSection
            data={data?.data}
            isLoading={isLoading}
            isError={isError}
            onView={view.open}
            onDelete={(row) => deleteRecord(row._id)}
            state={{ ...list.table, total: data?.meta?.total }}
          />
        </Card.Content>
      </Card>

      <PackageTransactionViewModal
        default={view.record}
        isOpen={view.isOpen}
        setIsOpen={view.setIsOpen}
      />
    </main>
  );
};

export default PackageTransactionsPage;
