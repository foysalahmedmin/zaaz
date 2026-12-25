"use client";

import { ActiveBadge } from "@/components/ui/Badge";
import { formatDateTime } from "@/utils/format";
import DataTable, { type TColumn } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import useList from "@/hooks/states/useList";
import { fetchBillingSettingHistories } from "@/services/billing-setting-history.service";
import type { TBillingSettingHistory } from "@/types/billing-setting-history.type";
import type { TBillingSetting } from "@/types/billing-setting.type";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

type BillingSettingHistoryModalProps = {
  setting?: TBillingSetting | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const COLUMNS: TColumn<TBillingSettingHistory>[] = [
  {
    name: "Changed",
    field: "created_at",
    isSortable: true,
    cell: ({ row }) => formatDateTime(row.created_at),
  },
  {
    name: "Price of one credit",
    field: "credit_price",
    isSortable: true,
    cell: ({ row }) => <span className="font-medium">${row.credit_price}</span>,
  },
  {
    name: "Default",
    field: "is_initial",
    cell: ({ row }) => (row.is_initial ? "Yes" : "No"),
  },
  {
    name: "Status",
    field: "is_active",
    cell: ({ row }) => <ActiveBadge isActive={row.is_active} />,
  },
];

const BillingSettingHistoryModal = ({
  setting,
  isOpen,
  setIsOpen,
}: BillingSettingHistoryModalProps) => {
  const list = useList();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["billing-setting-histories", setting?._id, list.params],
    queryFn: () => fetchBillingSettingHistories(setting!._id, list.params),
    enabled: Boolean(setting) && isOpen,
    placeholderData: keepPreviousData,
  });

  return (
    <Modal isOpen={isOpen} setIsOpen={setIsOpen}>
      <Modal.Backdrop>
        <Modal.Content size="xl">
          <Modal.Header>
            <Modal.Title>Earlier credit prices</Modal.Title>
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

export default BillingSettingHistoryModal;
