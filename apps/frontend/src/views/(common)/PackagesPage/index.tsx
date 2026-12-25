"use client";

import PackagesDataTableSection from "@/components/(common)/packages-page/PackagesDataTableSection";
import PackagesStatisticsSection from "@/components/(common)/packages-page/PackagesStatisticsSection";
import PackageFormModal from "@/components/modals/PackageFormModal";
import ListFilters, { ACTIVE_FILTER } from "@/components/partials/ListFilters";
import PageHeader from "@/components/sections/PageHeader";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import useList from "@/hooks/states/useList";
import useRecordDialog from "@/hooks/states/useRecordDialog";
import useDeleteRecord from "@/hooks/utils/useDeleteRecord";
import {
  fetchPackages,
  updatePackageIsInitial,
  deletePackage,
} from "@/services/package.service";
import type { TPackage } from "@/types/package.type";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import useListMutation from "@/hooks/utils/useListMutation";

const PackagesPage = () => {
  const list = useList();

  const form = useRecordDialog<TPackage>();

  const deleteRecord = useDeleteRecord({
    noun: "package",
    remove: deletePackage,
    queryKey: "packages",
  });

  const { mutate: setInitial } = useListMutation({
    run: ({ id, is_initial }: { id: string; is_initial: boolean }) =>
      updatePackageIsInitial(id, is_initial),
    queryKeys: [["packages"]],
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["packages", list.params],
    queryFn: () => fetchPackages(list.params),
    placeholderData: keepPreviousData,
  });

  return (
    <main className="space-y-6">
      <PageHeader
        name="Packages"
        slot={
          <Button onClick={() => form.open()}>
            <Plus className="size-4" /> Add package
          </Button>
        }
      />
      <PackagesStatisticsSection meta={data?.meta} />
      <ListFilters list={list} fields={[ACTIVE_FILTER]} />
      <Card>
        <Card.Content>
          <PackagesDataTableSection
            data={data?.data}
            isLoading={isLoading}
            isError={isError}
            onEdit={form.open}
            onDelete={(row) => deleteRecord(row._id, row.name)}
            onToggleInitial={(row, is_initial) =>
              setInitial({ id: row._id, is_initial })
            }
            state={{ ...list.table, total: data?.meta?.total }}
          />
        </Card.Content>
      </Card>
      <PackageFormModal
        package={form.record}
        isOpen={form.isOpen}
        setIsOpen={form.setIsOpen}
      />
    </main>
  );
};

export default PackagesPage;
