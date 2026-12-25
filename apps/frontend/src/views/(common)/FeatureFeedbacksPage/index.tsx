"use client";

import FeatureFeedbacksDataTableSection from "@/components/(common)/feature-feedbacks-page/FeatureFeedbacksDataTableSection";
import FeatureFeedbackViewModal from "@/components/modals/FeatureFeedbackViewModal";
import ListFilters from "@/components/partials/ListFilters";
import PageHeader from "@/components/sections/PageHeader";
import { Card } from "@/components/ui/Card";
import useList from "@/hooks/states/useList";
import useRecordDialog from "@/hooks/states/useRecordDialog";
import useDeleteRecord, { NO_RESTORE } from "@/hooks/utils/useDeleteRecord";
import {
  fetchFeatureFeedbacks,
  updateFeatureFeedback,
  deleteFeatureFeedback,
} from "@/services/feature-feedback.service";
import type { TFeatureFeedback } from "@/types/feature-feedback.type";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import useListMutation from "@/hooks/utils/useListMutation";

const FeatureFeedbacksPage = () => {
  const list = useList();

  const view = useRecordDialog<TFeatureFeedback>();

  const deleteRecord = useDeleteRecord({
    noun: "feedback",
    remove: deleteFeatureFeedback,
    queryKey: "feature-feedbacks",
    message: NO_RESTORE,
  });

  const { mutate: setStatus } = useListMutation({
    run: ({ id, status }: { id: string; status: string }) =>
      updateFeatureFeedback(id, { status }),
    done: "Status changed",
    queryKeys: [["feature-feedbacks"]],
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["feature-feedbacks", list.params],
    queryFn: () => fetchFeatureFeedbacks(list.params),
    placeholderData: keepPreviousData,
  });

  return (
    <main className="space-y-6">
      <PageHeader name="Feature Feedbacks" />

      <ListFilters
        list={list}
        fields={[
          {
            name: "status",
            label: "Status",
            options: [
              ["pending", "Pending"],
              ["reviewed", "Reviewed"],
              ["resolved", "Resolved"],
            ],
          },
          {
            name: "category",
            label: "Category",
            options: [
              ["suggestion", "Suggestion"],
              ["bug", "Bug"],
              ["compliment", "Compliment"],
              ["other", "Other"],
            ],
          },
        ]}
      />
      <Card>
        <Card.Content>
          <FeatureFeedbacksDataTableSection
            data={data?.data}
            isLoading={isLoading}
            isError={isError}
            onView={view.open}
            onStatusUpdate={(id, status) => setStatus({ id, status })}
            onDelete={(id) => deleteRecord(id)}
            state={{ ...list.table, total: data?.meta?.total }}
          />
        </Card.Content>
      </Card>

      <FeatureFeedbackViewModal
        feedback={view.record}
        isOpen={view.isOpen}
        setIsOpen={view.setIsOpen}
      />
    </main>
  );
};

export default FeatureFeedbacksPage;
