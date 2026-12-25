"use client";

import UsersDataTableSection from "@/components/(common)/users-page/UsersDataTableSection";
import UsersStatisticsSection from "@/components/(common)/users-page/UsersStatisticsSection";
import UserFormModal from "@/components/modals/UserFormModal";
import ListFilters from "@/components/partials/ListFilters";
import PageHeader from "@/components/sections/PageHeader";
import { Card } from "@/components/ui/Card";
import useList from "@/hooks/states/useList";
import useRecordDialog from "@/hooks/states/useRecordDialog";
import useDeleteRecord from "@/hooks/utils/useDeleteRecord";
import { fetchUsers, deleteUser } from "@/services/user.service";
import type { TUser } from "@/types/user.type";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

const UsersPage = () => {
  const list = useList();

  const form = useRecordDialog<TUser>();

  const deleteRecord = useDeleteRecord({
    noun: "user",
    remove: deleteUser,
    queryKey: "users",
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: ["users", list.params],
    queryFn: () => fetchUsers(list.params),
    placeholderData: keepPreviousData,
  });

  return (
    <main className="space-y-6">
      <PageHeader name="Users" />
      <UsersStatisticsSection meta={data?.meta} />
      <ListFilters
        list={list}
        fields={[
          {
            name: "role",
            label: "Role",
            options: [
              ["user", "User"],
              ["admin", "Admin"],
              ["super-admin", "Super admin"],
            ],
          },
          {
            name: "status",
            label: "Status",
            options: [
              ["in-progress", "Active"],
              ["blocked", "Blocked"],
            ],
          },
          {
            name: "is_verified",
            label: "Email",
            options: [
              ["true", "Verified"],
              ["false", "Not verified"],
            ],
          },
        ]}
      />
      <Card>
        <Card.Content>
          <UsersDataTableSection
            data={data?.data}
            isLoading={isLoading}
            isError={isError}
            onEdit={form.open}
            onDelete={(row) => deleteRecord(row._id, row.name)}
            state={{ ...list.table, total: data?.meta?.total }}
          />
        </Card.Content>
      </Card>
      <UserFormModal
        user={form.record}
        isOpen={form.isOpen}
        setIsOpen={form.setIsOpen}
      />
    </main>
  );
};

export default UsersPage;
