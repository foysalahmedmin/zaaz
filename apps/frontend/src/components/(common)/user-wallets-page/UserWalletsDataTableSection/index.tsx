"use client";

import RowActions from "@/components/partials/RowActions";
import TwoLines from "@/components/partials/TwoLines";
import type { TColumn, TState } from "@/components/ui/DataTable";
import DataTable from "@/components/ui/DataTable";
import type { TUserWallet } from "@/types/user-wallet.type";
import { formatDate, formatNumber } from "@/utils/format";
import { Eye } from "lucide-react";

type UserWalletsDataTableSectionProps = {
  data?: TUserWallet[];
  isLoading: boolean;
  isError?: boolean;
  state?: TState;
};

const UserWalletsDataTableSection = ({
  data = [],
  isLoading,
  isError,
  state,
}: UserWalletsDataTableSectionProps) => {
  const columns: TColumn<TUserWallet>[] = [
    {
      name: "User",
      field: "email",
      isSortable: true,
      cell: ({ row }) => <TwoLines title={row.email ?? "—"} text={row.user} />,
    },
    {
      name: "Credits",
      field: "credits",
      isSortable: true,
      cell: ({ row }) => (
        <span className="font-medium">{formatNumber(row.credits)}</span>
      ),
    },
    {
      name: "Free credits",
      field: "initial_credits_given",
      isSortable: true,
      cell: ({ row }) => (row.initial_credits_given ? "Given" : "Not given"),
    },
    {
      name: "Free package",
      field: "initial_package_given",
      isSortable: true,
      cell: ({ row }) => (row.initial_package_given ? "Given" : "Not given"),
    },
    {
      name: "Created",
      field: "created_at",
      isSortable: true,
      cell: ({ row }) => formatDate(row.created_at),
    },
    {
      name: "Actions",
      field: "_id",
      cell: ({ row }) => (
        <RowActions
          actions={[
            {
              label: "View",
              icon: Eye,
              href: `/admin/user-wallets/${row._id}`,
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

export default UserWalletsDataTableSection;
