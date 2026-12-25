"use client";

import RowActions from "@/components/partials/RowActions";
import TwoLines from "@/components/partials/TwoLines";
import { ActiveBadge } from "@/components/ui/Badge";
import type { TColumn, TState } from "@/components/ui/DataTable";
import DataTable from "@/components/ui/DataTable";
import type { TFeature } from "@/types/feature.type";
import { Eye, Pencil, Trash2 } from "lucide-react";

type FeaturesDataTableSectionProps = {
  data?: TFeature[];
  isLoading: boolean;
  isError?: boolean;
  onEdit: (row: TFeature) => void;
  onDelete: (row: TFeature) => void;
  state?: TState;
};

const FeaturesDataTableSection = ({
  data = [],
  isLoading,
  isError,
  onEdit,
  onDelete,
  state,
}: FeaturesDataTableSectionProps) => {
  const columns: TColumn<TFeature>[] = [
    {
      name: "Name",
      field: "name",
      isSortable: true,
      cell: ({ row }) => <TwoLines title={row.name} text={row.description} />,
    },
    {
      name: "Type",
      field: "type",
      isSortable: true,
      cell: ({ row }) => <span className="capitalize">{row.type}</span>,
    },
    { name: "Position", field: "sequence", isSortable: true },
    {
      name: "Status",
      field: "is_active",
      isSortable: true,
      cell: ({ row }) => <ActiveBadge isActive={row.is_active} />,
    },
    {
      name: "Actions",
      field: "_id",
      cell: ({ row }) => (
        <RowActions
          actions={[
            { label: "View", icon: Eye, href: `/admin/features/${row._id}` },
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

export default FeaturesDataTableSection;
