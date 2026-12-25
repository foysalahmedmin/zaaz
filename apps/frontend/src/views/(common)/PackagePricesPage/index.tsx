"use client";

import PackagePricesDataTableSection from "@/components/(common)/package-prices-page/PackagePricesDataTableSection";
import PackagePricesStatisticsSection from "@/components/(common)/package-prices-page/PackagePricesStatisticsSection";
import PackagePriceFormModal from "@/components/modals/PackagePriceFormModal";
import ListFilters, {
  ACTIVE_FILTER,
  toOptions,
} from "@/components/partials/ListFilters";
import PageHeader from "@/components/sections/PageHeader";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import useList from "@/hooks/states/useList";
import useRecordDialog from "@/hooks/states/useRecordDialog";
import useDeleteRecord, { NO_RESTORE } from "@/hooks/utils/useDeleteRecord";
import {
  fetchPackagePrices,
  deletePackagePrice,
} from "@/services/package-price.service";
import type { TPackagePrice } from "@/types/package-price.type";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchPackages } from "@/services/package.service";
import { fetchIntervals } from "@/services/interval.service";

const PackagePricesPage = () => {
  const list = useList();

  const form = useRecordDialog<TPackagePrice>();

  const deleteRecord = useDeleteRecord({
    noun: "price",
    remove: deletePackagePrice,
    queryKey: "package-prices",
    message: NO_RESTORE,
  });

  const { data: packages } = useQuery({
    queryKey: ["packages", "options"],
    queryFn: () => fetchPackages({ sort: "name" }),
  });

  const { data: intervals } = useQuery({
    queryKey: ["intervals", "options"],
    queryFn: () => fetchIntervals({ sort: "duration" }),
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["package-prices", list.params],
    queryFn: () => fetchPackagePrices(list.params),
    placeholderData: keepPreviousData,
  });

  return (
    <main className="space-y-6">
      <PageHeader
        name="Package Prices"
        slot={
          <Button onClick={() => form.open()}>
            <Plus className="size-4" /> Add price
          </Button>
        }
      />
      <PackagePricesStatisticsSection meta={data?.meta} />
      <ListFilters
        list={list}
        fields={[
          {
            name: "package",
            label: "Package",
            options: toOptions(packages?.data),
          },
          {
            name: "interval",
            label: "Interval",
            options: toOptions(intervals?.data),
          },
          ACTIVE_FILTER,
        ]}
      />
      <Card>
        <Card.Content>
          <PackagePricesDataTableSection
            data={data?.data}
            isLoading={isLoading}
            isError={isError}
            onEdit={form.open}
            onDelete={(row) => deleteRecord(row._id)}
            state={{ ...list.table, total: data?.meta?.total }}
          />
        </Card.Content>
      </Card>
      <PackagePriceFormModal
        price={form.record}
        isOpen={form.isOpen}
        setIsOpen={form.setIsOpen}
      />
    </main>
  );
};

export default PackagePricesPage;
