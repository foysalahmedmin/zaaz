"use client";

import IntervalsDataTableSection from "@/components/(common)/intervals-page/IntervalsDataTableSection";
import IntervalsStatisticsSection from "@/components/(common)/intervals-page/IntervalsStatisticsSection";
import IntervalFormModal from "@/components/modals/IntervalFormModal";
import IntervalViewModal from "@/components/modals/IntervalViewModal";
import ListFilters, { ACTIVE_FILTER } from "@/components/partials/ListFilters";
import PageHeader from "@/components/sections/PageHeader";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import useList from "@/hooks/states/useList";
import useRecordDialog from "@/hooks/states/useRecordDialog";
import useDeleteRecord from "@/hooks/utils/useDeleteRecord";
import { fetchIntervals, deleteInterval } from "@/services/interval.service";
import type { TInterval } from "@/types/interval.type";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

const IntervalsPage = () => {
  const list = useList();

  const form = useRecordDialog<TInterval>();

  const view = useRecordDialog<TInterval>();

  const deleteRecord = useDeleteRecord({
    noun: "interval",
    remove: deleteInterval,
    queryKey: "intervals",
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["intervals", list.params],
    queryFn: () => fetchIntervals(list.params),
    placeholderData: keepPreviousData,
  });

  return (
    <main className="space-y-6">
      <PageHeader
        name="Intervals"
        slot={
          <Button onClick={() => form.open()}>
            <Plus className="size-4" /> Add interval
          </Button>
        }
      />
      <IntervalsStatisticsSection meta={data?.meta} />
      <ListFilters list={list} fields={[ACTIVE_FILTER]} />
      <Card>
        <Card.Content>
          <IntervalsDataTableSection
            data={data?.data}
            isLoading={isLoading}
            isError={isError}
            onEdit={form.open}
            onView={view.open}
            onDelete={(row) => deleteRecord(row._id, row.name)}
            state={{ ...list.table, total: data?.meta?.total }}
          />
        </Card.Content>
      </Card>
      <IntervalFormModal
        interval={form.record}
        isOpen={form.isOpen}
        setIsOpen={form.setIsOpen}
      />
      <IntervalViewModal
        interval={view.record}
        isOpen={view.isOpen}
        setIsOpen={view.setIsOpen}
      />
    </main>
  );
};

export default IntervalsPage;
