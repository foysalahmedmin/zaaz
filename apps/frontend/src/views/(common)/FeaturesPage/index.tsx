"use client";

import FeaturesDataTableSection from "@/components/(common)/features-page/FeaturesDataTableSection";
import FeaturesStatisticsSection from "@/components/(common)/features-page/FeaturesStatisticsSection";
import FeatureFormModal from "@/components/modals/FeatureFormModal";
import ListFilters, { ACTIVE_FILTER } from "@/components/partials/ListFilters";
import PageHeader from "@/components/sections/PageHeader";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import useList from "@/hooks/states/useList";
import useRecordDialog from "@/hooks/states/useRecordDialog";
import useDeleteRecord from "@/hooks/utils/useDeleteRecord";
import { fetchFeatures, deleteFeature } from "@/services/feature.service";
import type { TFeature } from "@/types/feature.type";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

const FeaturesPage = () => {
  const list = useList();

  const form = useRecordDialog<TFeature>();

  const deleteRecord = useDeleteRecord({
    noun: "feature",
    remove: deleteFeature,
    queryKey: "features",
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["features", list.params],
    queryFn: () => fetchFeatures(list.params),
    placeholderData: keepPreviousData,
  });

  return (
    <main className="space-y-6">
      <PageHeader
        name="Features"
        slot={
          <Button onClick={() => form.open()}>
            <Plus className="size-4" /> Add feature
          </Button>
        }
      />
      <FeaturesStatisticsSection meta={data?.meta} />
      <ListFilters list={list} fields={[ACTIVE_FILTER]} />
      <Card>
        <Card.Content>
          <FeaturesDataTableSection
            data={data?.data}
            isLoading={isLoading}
            isError={isError}
            onEdit={form.open}
            onDelete={(row) => deleteRecord(row._id, row.name)}
            state={{ ...list.table, total: data?.meta?.total }}
          />
        </Card.Content>
      </Card>
      <FeatureFormModal
        feature={form.record}
        isOpen={form.isOpen}
        setIsOpen={form.setIsOpen}
      />
    </main>
  );
};

export default FeaturesPage;
