"use client";

import CouponsDataTableSection from "@/components/(common)/coupons-page/CouponsDataTableSection";
import CouponsStatisticsSection from "@/components/(common)/coupons-page/CouponsStatisticsSection";
import CouponFormModal from "@/components/modals/CouponFormModal";
import ListFilters, { ACTIVE_FILTER } from "@/components/partials/ListFilters";
import PageHeader from "@/components/sections/PageHeader";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import useList from "@/hooks/states/useList";
import useRecordDialog from "@/hooks/states/useRecordDialog";
import useDeleteRecord, { NO_RESTORE } from "@/hooks/utils/useDeleteRecord";
import { fetchCoupons, deleteCoupon } from "@/services/coupon.service";
import type { TCoupon } from "@/types/coupon.type";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

const CouponsPage = () => {
  const list = useList();

  const form = useRecordDialog<TCoupon>();

  const deleteRecord = useDeleteRecord({
    noun: "coupon",
    remove: deleteCoupon,
    queryKey: "coupons",
    message: NO_RESTORE,
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["coupons", list.params],
    queryFn: () => fetchCoupons(list.params),
    placeholderData: keepPreviousData,
  });

  return (
    <main className="space-y-6">
      <PageHeader
        name="Coupons"
        slot={
          <Button onClick={() => form.open()}>
            <Plus className="size-4" /> Add coupon
          </Button>
        }
      />
      <CouponsStatisticsSection meta={data?.meta} />
      <ListFilters list={list} fields={[ACTIVE_FILTER]} />
      <Card>
        <Card.Content>
          <CouponsDataTableSection
            data={data?.data}
            isLoading={isLoading}
            isError={isError}
            onEdit={form.open}
            onDelete={(row) => deleteRecord(row._id, row.code)}
            state={{ ...list.table, total: data?.meta?.total }}
          />
        </Card.Content>
      </Card>
      <CouponFormModal
        coupon={form.record}
        isOpen={form.isOpen}
        setIsOpen={form.setIsOpen}
      />
    </main>
  );
};

export default CouponsPage;
