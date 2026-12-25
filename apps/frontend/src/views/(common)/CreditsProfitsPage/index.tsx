"use client";

import CreditsProfitsDataTableSection from "@/components/(common)/credits-profits-page/CreditsProfitsDataTableSection";
import CreditsProfitsStatisticsSection from "@/components/(common)/credits-profits-page/CreditsProfitsStatisticsSection";
import CreditsProfitFormModal from "@/components/modals/CreditsProfitFormModal";
import ListFilters, { ACTIVE_FILTER } from "@/components/partials/ListFilters";
import PageHeader from "@/components/sections/PageHeader";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import useList from "@/hooks/states/useList";
import useRecordDialog from "@/hooks/states/useRecordDialog";
import useDeleteRecord from "@/hooks/utils/useDeleteRecord";
import {
  fetchCreditsProfits,
  deleteCreditsProfit,
} from "@/services/credits-profit.service";
import type { TCreditsProfit } from "@/types/credits-profit.type";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

const CreditsProfitsPage = () => {
  const list = useList();

  const form = useRecordDialog<TCreditsProfit>();

  const deleteRecord = useDeleteRecord({
    noun: "profit rate",
    remove: deleteCreditsProfit,
    queryKey: "credits-profits",
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["credits-profits", list.params],
    queryFn: () => fetchCreditsProfits(list.params),
    placeholderData: keepPreviousData,
  });

  return (
    <main className="space-y-6">
      <PageHeader
        name="Credits Profits"
        slot={
          <Button onClick={() => form.open()}>
            <Plus className="size-4" /> Add profit rate
          </Button>
        }
      />
      <CreditsProfitsStatisticsSection meta={data?.meta} />
      <ListFilters list={list} fields={[ACTIVE_FILTER]} />
      <Card>
        <Card.Content>
          <CreditsProfitsDataTableSection
            data={data?.data}
            isLoading={isLoading}
            isError={isError}
            onEdit={form.open}
            onDelete={(row) => deleteRecord(row._id, row.name)}
            state={{ ...list.table, total: data?.meta?.total }}
          />
        </Card.Content>
      </Card>
      <CreditsProfitFormModal
        profit={form.record}
        isOpen={form.isOpen}
        setIsOpen={form.setIsOpen}
      />
    </main>
  );
};

export default CreditsProfitsPage;
