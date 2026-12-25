"use client";

import AiModelsDataTableSection from "@/components/(common)/ai-models-page/AiModelsDataTableSection";
import AiModelFormModal from "@/components/modals/AiModelFormModal";
import AiModelViewModal from "@/components/modals/AiModelViewModal";
import ListFilters, { ACTIVE_FILTER } from "@/components/partials/ListFilters";
import PageHeader from "@/components/sections/PageHeader";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import useList from "@/hooks/states/useList";
import useRecordDialog from "@/hooks/states/useRecordDialog";
import useDeleteRecord from "@/hooks/utils/useDeleteRecord";
import {
  fetchAiModels,
  updateAiModel,
  deleteAiModel,
} from "@/services/ai-model.service";
import type { TAiModel } from "@/types/ai-model.type";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import useListMutation from "@/hooks/utils/useListMutation";
import AiModelHistoryModal from "@/components/modals/AiModelHistoryModal";

const AiModelsPage = () => {
  const list = useList();

  const form = useRecordDialog<TAiModel>();

  const view = useRecordDialog<TAiModel>();

  const deleteRecord = useDeleteRecord({
    noun: "AI model",
    remove: deleteAiModel,
    queryKey: "ai-models",
  });

  const history = useRecordDialog<TAiModel>();

  const { mutate: setInitial } = useListMutation({
    run: ({ id, is_initial }: { id: string; is_initial: boolean }) =>
      updateAiModel(id, { is_initial }),
    queryKeys: [["ai-models"]],
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["ai-models", list.params],
    queryFn: () => fetchAiModels(list.params),
    placeholderData: keepPreviousData,
  });

  return (
    <main className="space-y-6">
      <PageHeader
        name="AI Models"
        slot={
          <Button onClick={() => form.open()}>
            <Plus className="size-4" /> Add AI model
          </Button>
        }
      />

      <ListFilters list={list} fields={[ACTIVE_FILTER]} />
      <Card>
        <Card.Content>
          <AiModelsDataTableSection
            data={data?.data}
            isLoading={isLoading}
            isError={isError}
            onEdit={form.open}
            onView={view.open}
            onDelete={(row) => deleteRecord(row._id, row.name)}
            onHistory={history.open}
            onToggleInitial={(row, is_initial) =>
              setInitial({ id: row._id, is_initial })
            }
            state={{ ...list.table, total: data?.meta?.total }}
          />
        </Card.Content>
      </Card>
      <AiModelFormModal
        model={form.record}
        isOpen={form.isOpen}
        setIsOpen={form.setIsOpen}
      />
      <AiModelViewModal
        model={view.record}
        isOpen={view.isOpen}
        setIsOpen={view.setIsOpen}
      />
      <AiModelHistoryModal
        model={history.record}
        isOpen={history.isOpen}
        setIsOpen={history.setIsOpen}
      />
    </main>
  );
};

export default AiModelsPage;
