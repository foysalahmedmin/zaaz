"use client";

import TwoLines from "@/components/partials/TwoLines";
import { ActiveBadge } from "@/components/ui/Badge";
import { formatDateTime, formatTokenPrice } from "@/utils/format";
import DataTable, { type TColumn } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import useList from "@/hooks/states/useList";
import { fetchAiModelHistories } from "@/services/ai-model-history.service";
import type { TAiModelHistory } from "@/types/ai-model-history.type";
import type { TAiModel } from "@/types/ai-model.type";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

type AiModelHistoryModalProps = {
  model?: TAiModel | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const COLUMNS: TColumn<TAiModelHistory>[] = [
  {
    name: "Changed",
    field: "created_at",
    isSortable: true,
    cell: ({ row }) => formatDateTime(row.created_at),
  },
  {
    name: "Name",
    field: "name",
    isSortable: true,
    cell: ({ row }) => <TwoLines title={row.name} text={row.value} />,
  },
  {
    name: "Input, 1M tokens",
    field: "input_token_price",
    isSortable: true,
    cell: ({ row }) => formatTokenPrice(row.input_token_price),
  },
  {
    name: "Output, 1M tokens",
    field: "output_token_price",
    isSortable: true,
    cell: ({ row }) => formatTokenPrice(row.output_token_price),
  },
  {
    name: "Status",
    field: "is_active",
    cell: ({ row }) => <ActiveBadge isActive={row.is_active} />,
  },
];

const AiModelHistoryModal = ({
  model,
  isOpen,
  setIsOpen,
}: AiModelHistoryModalProps) => {
  const list = useList();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["ai-model-histories", model?._id, list.params],
    queryFn: () => fetchAiModelHistories(model!._id, list.params),
    enabled: Boolean(model) && isOpen,
    placeholderData: keepPreviousData,
  });

  return (
    <Modal isOpen={isOpen} setIsOpen={setIsOpen}>
      <Modal.Backdrop>
        <Modal.Content size="xl">
          <Modal.Header>
            <Modal.Title>Earlier versions of {model?.name}</Modal.Title>
            <Modal.Close />
          </Modal.Header>
          <Modal.Body>
            <DataTable
              status={isLoading ? "loading" : isError ? "error" : "success"}
              columns={COLUMNS}
              data={data?.data ?? []}
              config={{ isViewSearch: false }}
              state={{ ...list.table, total: data?.meta?.total }}
            />
          </Modal.Body>
        </Modal.Content>
      </Modal.Backdrop>
    </Modal>
  );
};

export default AiModelHistoryModal;
