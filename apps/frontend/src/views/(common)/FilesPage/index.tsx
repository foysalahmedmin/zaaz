"use client";

import FilesDataTableSection from "@/components/(common)/files-page/FilesDataTableSection";
import ListFilters from "@/components/partials/ListFilters";
import PageHeader from "@/components/sections/PageHeader";
import { Card } from "@/components/ui/Card";
import useList from "@/hooks/states/useList";
import useDeleteRecord from "@/hooks/utils/useDeleteRecord";
import { fetchFiles, deleteFile } from "@/services/file.service";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

const FilesPage = () => {
  const list = useList();

  const deleteRecord = useDeleteRecord({
    noun: "file",
    remove: deleteFile,
    queryKey: "files",
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["files", list.params],
    queryFn: () => fetchFiles(list.params),
    placeholderData: keepPreviousData,
  });

  return (
    <main className="space-y-6">
      <PageHeader name="Files" />

      <ListFilters
        list={list}
        fields={[
          {
            name: "status",
            label: "Status",
            options: [
              ["active", "Active"],
              ["inactive", "Inactive"],
              ["archived", "Archived"],
            ],
          },
          {
            name: "provider",
            label: "Stored in",
            options: [
              ["local", "This server"],
              ["gcs", "Google Cloud"],
            ],
          },
        ]}
      />
      <Card>
        <Card.Content>
          <FilesDataTableSection
            data={data?.data}
            isLoading={isLoading}
            isError={isError}
            onDelete={(row) =>
              deleteRecord(row._id, row.name || row.originalname)
            }
            state={{ ...list.table, total: data?.meta?.total }}
          />
        </Card.Content>
      </Card>
    </main>
  );
};

export default FilesPage;
