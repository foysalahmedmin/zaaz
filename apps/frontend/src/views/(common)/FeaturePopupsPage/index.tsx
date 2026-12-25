"use client";

import FeaturePopupsDataTableSection from "@/components/(common)/feature-popups-page/FeaturePopupsDataTableSection";
import FeaturePopupsStatisticsSection from "@/components/(common)/feature-popups-page/FeaturePopupsStatisticsSection";
import FeaturePopupFormModal from "@/components/modals/FeaturePopupFormModal";
import ListFilters, { ACTIVE_FILTER } from "@/components/partials/ListFilters";
import PageHeader from "@/components/sections/PageHeader";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import useList from "@/hooks/states/useList";
import useRecordDialog from "@/hooks/states/useRecordDialog";
import useDeleteRecord from "@/hooks/utils/useDeleteRecord";
import {
  fetchFeaturePopups,
  deleteFeaturePopup,
} from "@/services/feature-popup.service";
import type { TFeaturePopup } from "@/types/feature-popup.type";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

const FeaturePopupsPage = () => {
  const list = useList();

  const form = useRecordDialog<TFeaturePopup>();

  const deleteRecord = useDeleteRecord({
    noun: "popup",
    remove: deleteFeaturePopup,
    queryKey: "feature-popups",
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["feature-popups", list.params],
    queryFn: () => fetchFeaturePopups(list.params),
    placeholderData: keepPreviousData,
  });

  return (
    <main className="space-y-6">
      <PageHeader
        name="Feature Popups"
        slot={
          <Button onClick={() => form.open()}>
            <Plus className="size-4" /> Add popup
          </Button>
        }
      />
      <FeaturePopupsStatisticsSection meta={data?.meta} />
      <ListFilters list={list} fields={[ACTIVE_FILTER]} />
      <Card>
        <Card.Content>
          <FeaturePopupsDataTableSection
            data={data?.data}
            isLoading={isLoading}
            isError={isError}
            onEdit={form.open}
            onDelete={(row) => deleteRecord(row._id, row.name)}
            state={{ ...list.table, total: data?.meta?.total }}
          />
        </Card.Content>
      </Card>
      <FeaturePopupFormModal
        popup={form.record}
        isOpen={form.isOpen}
        setIsOpen={form.setIsOpen}
      />
    </main>
  );
};

export default FeaturePopupsPage;
