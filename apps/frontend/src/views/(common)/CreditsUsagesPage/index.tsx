"use client";

import CreditsUsagesDataTableSection from "@/components/(common)/credits-usages-page/CreditsUsagesDataTableSection";
import CreditsUsagesStatisticsSection from "@/components/(common)/credits-usages-page/CreditsUsagesStatisticsSection";
import CreditsUsageViewModal from "@/components/modals/CreditsUsageViewModal";
import ListFilters from "@/components/partials/ListFilters";
import PageHeader from "@/components/sections/PageHeader";
import { Card } from "@/components/ui/Card";
import useList from "@/hooks/states/useList";
import useRecordDialog from "@/hooks/states/useRecordDialog";
import { fetchCreditsUsages } from "@/services/credits-usage.service";
import type { TCreditsUsage } from "@/types/credits-usage.type";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchAiModels } from "@/services/ai-model.service";

const CreditsUsagesPage = () => {
  const list = useList();

  const view = useRecordDialog<TCreditsUsage>();

  const { data: models } = useQuery({
    queryKey: ["ai-models", "options"],
    queryFn: () => fetchAiModels({ sort: "name" }),
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["credits-usages", list.params],
    queryFn: () => fetchCreditsUsages(list.params),
    placeholderData: keepPreviousData,
  });

  return (
    <main className="space-y-6">
      <PageHeader name="Credits Usages" />
      <CreditsUsagesStatisticsSection meta={data?.meta} />
      <ListFilters
        list={list}
        fields={[
          {
            name: "ai_model",
            label: "AI model",
            options: (models?.data ?? []).map(
              ({ value, name }) => [value, name] as const,
            ),
          },
        ]}
      />
      <Card>
        <Card.Content>
          <CreditsUsagesDataTableSection
            data={data?.data}
            isLoading={isLoading}
            isError={isError}
            onView={view.open}
            state={{ ...list.table, total: data?.meta?.total }}
          />
        </Card.Content>
      </Card>

      <CreditsUsageViewModal
        usage={view.record}
        isOpen={view.isOpen}
        setIsOpen={view.setIsOpen}
      />
    </main>
  );
};

export default CreditsUsagesPage;
