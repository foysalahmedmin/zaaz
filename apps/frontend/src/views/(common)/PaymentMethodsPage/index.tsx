"use client";

import PaymentMethodsDataTableSection from "@/components/(common)/payment-methods-page/PaymentMethodsDataTableSection";
import PaymentMethodsStatisticsSection from "@/components/(common)/payment-methods-page/PaymentMethodsStatisticsSection";
import PaymentMethodFormModal from "@/components/modals/PaymentMethodFormModal";
import PaymentMethodViewModal from "@/components/modals/PaymentMethodViewModal";
import ListFilters, { ACTIVE_FILTER } from "@/components/partials/ListFilters";
import PageHeader from "@/components/sections/PageHeader";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import useList from "@/hooks/states/useList";
import useRecordDialog from "@/hooks/states/useRecordDialog";
import useDeleteRecord from "@/hooks/utils/useDeleteRecord";
import {
  fetchPaymentMethods,
  deletePaymentMethod,
} from "@/services/payment-method.service";
import type { TPaymentMethod } from "@/types/payment-method.type";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

const PaymentMethodsPage = () => {
  const list = useList();

  const form = useRecordDialog<TPaymentMethod>();

  const view = useRecordDialog<TPaymentMethod>();

  const deleteRecord = useDeleteRecord({
    noun: "payment method",
    remove: deletePaymentMethod,
    queryKey: "payment-methods",
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["payment-methods", list.params],
    queryFn: () => fetchPaymentMethods(list.params),
    placeholderData: keepPreviousData,
  });

  return (
    <main className="space-y-6">
      <PageHeader
        name="Payment Methods"
        slot={
          <Button onClick={() => form.open()}>
            <Plus className="size-4" /> Add payment method
          </Button>
        }
      />
      <PaymentMethodsStatisticsSection meta={data?.meta} />
      <ListFilters
        list={list}
        fields={[
          {
            name: "currencies",
            label: "Currency",
            options: [
              ["USD", "USD"],
              ["BDT", "BDT"],
            ],
          },
          ACTIVE_FILTER,
        ]}
      />
      <Card>
        <Card.Content>
          <PaymentMethodsDataTableSection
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
      <PaymentMethodFormModal
        method={form.record}
        isOpen={form.isOpen}
        setIsOpen={form.setIsOpen}
      />
      <PaymentMethodViewModal
        method={view.record}
        isOpen={view.isOpen}
        setIsOpen={view.setIsOpen}
      />
    </main>
  );
};

export default PaymentMethodsPage;
