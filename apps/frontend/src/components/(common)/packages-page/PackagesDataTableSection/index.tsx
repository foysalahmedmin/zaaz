"use client";

import RowActions from "@/components/partials/RowActions";
import TwoLines from "@/components/partials/TwoLines";
import { ActiveBadge, Badge } from "@/components/ui/Badge";
import type { TColumn, TState } from "@/components/ui/DataTable";
import DataTable from "@/components/ui/DataTable";
import { Switch } from "@/components/ui/Switch";
import type { TPackage } from "@/types/package.type";
import { formatPrice } from "@/utils/format";
import { Eye, Pencil, Trash2 } from "lucide-react";

type PackagesDataTableSectionProps = {
  data?: TPackage[];
  isLoading: boolean;
  isError?: boolean;
  onEdit: (row: TPackage) => void;
  onDelete: (row: TPackage) => void;
  onToggleInitial: (row: TPackage, is_initial: boolean) => void;
  state?: TState;
};

const PackagesDataTableSection = ({
  data = [],
  isLoading,
  isError,
  onEdit,
  onDelete,
  onToggleInitial,
  state,
}: PackagesDataTableSectionProps) => {
  const columns: TColumn<TPackage>[] = [
    {
      name: "Name",
      field: "name",
      isSortable: true,
      cell: ({ row }) => (
        <TwoLines
          title={
            <span className="flex items-center gap-2">
              {row.name}
              {row.badge && <Badge tone="neutral">{row.badge}</Badge>}
            </span>
          }
          text={row.description}
        />
      ),
    },
    {
      name: "Key",
      field: "value",
      isSortable: true,
      cell: ({ row }) => <code className="text-xs">{row.value}</code>,
    },
    {
      name: "Prices",
      field: "prices",
      cell: ({ row }) => (
        <ul className="space-y-0.5">
          {row.prices.map(({ _id, interval, price, is_active }) => (
            <li
              key={_id}
              className={is_active ? undefined : "text-muted-foreground"}
            >
              {formatPrice(price)} {interval.name.toLowerCase()}
              {!is_active && " (off sale)"}
            </li>
          ))}
        </ul>
      ),
    },
    { name: "Position", field: "sequence", isSortable: true },
    {
      name: "Status",
      field: "is_active",
      isSortable: true,
      cell: ({ row }) => <ActiveBadge isActive={row.is_active} />,
    },
    {
      name: "Given at sign-up",
      field: "is_initial",
      isSortable: true,
      cell: ({ row }) => (
        <Switch
          aria-label="Given at sign-up"
          checked={row.is_initial}
          onChange={(checked) => onToggleInitial(row, checked)}
        />
      ),
    },
    {
      name: "Actions",
      field: "_id",
      cell: ({ row }) => (
        <RowActions
          actions={[
            { label: "View", icon: Eye, href: `/admin/packages/${row._id}` },
            { label: "Edit", icon: Pencil, onClick: () => onEdit(row) },
            {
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

export default PackagesDataTableSection;
