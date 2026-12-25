"use client";

import RowActions from "@/components/partials/RowActions";
import TwoLines from "@/components/partials/TwoLines";
import UserAvatar from "@/components/partials/UserAvatar";
import { Badge } from "@/components/ui/Badge";
import type { TColumn, TState } from "@/components/ui/DataTable";
import DataTable from "@/components/ui/DataTable";
import type { TUser } from "@/types/user.type";
import { Eye, Pencil, Trash2 } from "lucide-react";

type UsersDataTableSectionProps = {
  data?: TUser[];
  isLoading: boolean;
  isError?: boolean;
  onEdit: (row: TUser) => void;
  onDelete: (row: TUser) => void;
  state?: TState;
};

const UsersDataTableSection = ({
  data = [],
  isLoading,
  isError,
  onEdit,
  onDelete,
  state,
}: UsersDataTableSectionProps) => {
  const columns: TColumn<TUser>[] = [
    {
      name: "Name",
      field: "name",
      isSortable: true,
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <UserAvatar user={row} />
          <TwoLines title={row.name} text={row.email} />
        </div>
      ),
    },
    {
      name: "Role",
      field: "role",
      isSortable: true,
      cell: ({ row }) => (
        <span className="capitalize">{row.role.replace("-", " ")}</span>
      ),
    },
    {
      name: "Email",
      field: "is_verified",
      isSortable: true,
      cell: ({ row }) => (
        <Badge tone={row.is_verified ? "success" : "warning"}>
          {row.is_verified ? "Verified" : "Not verified"}
        </Badge>
      ),
    },
    {
      name: "Status",
      field: "status",
      isSortable: true,
      cell: ({ row }) => (
        <Badge tone={row.status === "blocked" ? "danger" : "success"}>
          {row.status === "blocked" ? "Blocked" : "Active"}
        </Badge>
      ),
    },
    {
      name: "Actions",
      field: "_id",
      cell: ({ row }) => (
        <RowActions
          actions={[
            { label: "View", icon: Eye, href: `/admin/users/${row._id}` },
            // The API lets nobody change a super-admin
            row.role !== "super-admin" && {
              label: "Edit",
              icon: Pencil,
              onClick: () => onEdit(row),
            },
            row.role !== "super-admin" && {
              label: "Delete",
              icon: Trash2,
              onClick: () => onDelete(row),
              isDanger: true,
            },
          ]}
        />
      ),
    },
  ];

  return (
    <DataTable
      status={isLoading ? "loading" : isError ? "error" : "success"}
      columns={columns}
      data={data}
      state={state}
    />
  );
};

export default UsersDataTableSection;
