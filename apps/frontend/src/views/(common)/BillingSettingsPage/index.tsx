"use client";

import BillingSettingsDataTableSection from "@/components/(common)/billing-settings-page/BillingSettingsDataTableSection";
import BillingSettingFormModal from "@/components/modals/BillingSettingFormModal";
import BillingSettingViewModal from "@/components/modals/BillingSettingViewModal";
import ListFilters, { ACTIVE_FILTER } from "@/components/partials/ListFilters";
import PageHeader from "@/components/sections/PageHeader";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import useList from "@/hooks/states/useList";
import useRecordDialog from "@/hooks/states/useRecordDialog";
import useDeleteRecord from "@/hooks/utils/useDeleteRecord";
import {
  fetchBillingSettings,
  updateBillingSetting,
  deleteBillingSetting,
} from "@/services/billing-setting.service";
import type { TBillingSetting } from "@/types/billing-setting.type";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import useListMutation from "@/hooks/utils/useListMutation";
import BillingSettingHistoryModal from "@/components/modals/BillingSettingHistoryModal";

const BillingSettingsPage = () => {
  const list = useList();

  const form = useRecordDialog<TBillingSetting>();

  const view = useRecordDialog<TBillingSetting>();

  const deleteRecord = useDeleteRecord({
    noun: "credit price",
    remove: deleteBillingSetting,
    queryKey: "billing-settings",
  });

  const history = useRecordDialog<TBillingSetting>();

  const { mutate: setInitial } = useListMutation({
    run: ({ id, is_initial }: { id: string; is_initial: boolean }) =>
      updateBillingSetting(id, { is_initial }),
    queryKeys: [["billing-settings"]],
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["billing-settings", list.params],
    queryFn: () => fetchBillingSettings(list.params),
    placeholderData: keepPreviousData,
  });

  return (
    <main className="space-y-6">
      <PageHeader
        name="Billing Settings"
        slot={
          <Button onClick={() => form.open()}>
            <Plus className="size-4" /> Add credit price
          </Button>
        }
      />

      <ListFilters list={list} fields={[ACTIVE_FILTER]} />
      <Card>
        <Card.Content>
          <BillingSettingsDataTableSection
            data={data?.data}
            isLoading={isLoading}
            isError={isError}
            onEdit={form.open}
            onView={view.open}
            onDelete={(row) => deleteRecord(row._id)}
            onHistory={history.open}
            onToggleInitial={(row, is_initial) =>
              setInitial({ id: row._id, is_initial })
            }
            state={{ ...list.table, total: data?.meta?.total }}
          />
        </Card.Content>
      </Card>
      <BillingSettingFormModal
        setting={form.record}
        isOpen={form.isOpen}
        setIsOpen={form.setIsOpen}
      />
      <BillingSettingViewModal
        setting={view.record}
        isOpen={view.isOpen}
        setIsOpen={view.setIsOpen}
      />
      <BillingSettingHistoryModal
        setting={history.record}
        isOpen={history.isOpen}
        setIsOpen={history.setIsOpen}
      />
    </main>
  );
};

export default BillingSettingsPage;
