"use client";

import FeatureUsageLogsDataTableSection from "@/components/(common)/feature-usage-logs-page/FeatureUsageLogsDataTableSection";
import FeatureUsageLogsStatisticsSection from "@/components/(common)/feature-usage-logs-page/FeatureUsageLogsStatisticsSection";
import FeatureUsageLogViewModal from "@/components/modals/FeatureUsageLogViewModal";
import ListFilters, { toOptions } from "@/components/partials/ListFilters";
import PageHeader from "@/components/sections/PageHeader";
import { Card } from "@/components/ui/Card";
import useList from "@/hooks/states/useList";
import useRecordDialog from "@/hooks/states/useRecordDialog";
import useDeleteRecord, { NO_RESTORE } from "@/hooks/utils/useDeleteRecord";
import {
  fetchFeatureUsageLogs,
  deleteFeatureUsageLog,
} from "@/services/feature-usage-log.service";
import type { TFeatureUsageLog } from "@/types/feature-usage-log.type";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchFeatures } from "@/services/feature.service";
import { fetchFeatureEndpoints } from "@/services/feature-endpoint.service";

const FeatureUsageLogsPage = () => {
  const list = useList();

  const view = useRecordDialog<TFeatureUsageLog>();

  const deleteRecord = useDeleteRecord({
    noun: "log entry",
    remove: deleteFeatureUsageLog,
    queryKey: "feature-usage-logs",
    message: NO_RESTORE,
  });

  const { feature } = list.filters;

  const { data: features } = useQuery({
    queryKey: ["features", "options"],
    queryFn: () => fetchFeatures({ sort: "name" }),
  });

  const { data: endpoints } = useQuery({
    queryKey: ["feature-endpoints", "options", feature],
    queryFn: () =>
      fetchFeatureEndpoints({ sort: "name", ...(feature && { feature }) }),
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["feature-usage-logs", list.params],
    queryFn: () => fetchFeatureUsageLogs(list.params),
    placeholderData: keepPreviousData,
  });

  return (
    <main className="space-y-6">
      <PageHeader name="Feature Usage Logs" />
      <FeatureUsageLogsStatisticsSection meta={data?.meta} />
      <ListFilters
        list={list}
        fields={[
          {
            name: "feature",
            label: "Feature",
            options: toOptions(features?.data),
          },
          {
            name: "feature_endpoint",
            label: "Endpoint",
            options: toOptions(endpoints?.data),
          },
          {
            name: "status",
            label: "Status",
            options: [
              ["success", "Succeeded"],
              ["failed", "Failed"],
            ],
          },
        ]}
      />
      <Card>
        <Card.Content>
          <FeatureUsageLogsDataTableSection
            data={data?.data}
            isLoading={isLoading}
            isError={isError}
            onView={view.open}
            onDelete={(row) => deleteRecord(row._id)}
            state={{ ...list.table, total: data?.meta?.total }}
          />
        </Card.Content>
      </Card>

      <FeatureUsageLogViewModal
        log={view.record}
        isOpen={view.isOpen}
        setIsOpen={view.setIsOpen}
      />
    </main>
  );
};

export default FeatureUsageLogsPage;
