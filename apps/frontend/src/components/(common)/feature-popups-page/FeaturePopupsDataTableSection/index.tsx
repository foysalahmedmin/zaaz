"use client";

import RowActions from "@/components/partials/RowActions";
import TwoLines from "@/components/partials/TwoLines";
import { ActiveBadge } from "@/components/ui/Badge";
import type { TColumn, TState } from "@/components/ui/DataTable";
import DataTable from "@/components/ui/DataTable";
import type { TFeaturePopup } from "@/types/feature-popup.type";
import getRefName from "@/utils/getRefName";
import { Pencil, Trash2 } from "lucide-react";

type FeaturePopupsDataTableSectionProps = {
  data?: TFeaturePopup[];
  isLoading: boolean;
  isError?: boolean;
  onEdit: (row: TFeaturePopup) => void;
  onDelete: (row: TFeaturePopup) => void;
  state?: TState;
};

const FeaturePopupsDataTableSection = ({
  data = [],
  isLoading,
  isError,
  onEdit,
  onDelete,
  state,
}: FeaturePopupsDataTableSectionProps) => {
  const columns: TColumn<TFeaturePopup>[] = [
    {
      name: "Name",
      field: "name",
      isSortable: true,
      cell: ({ row }) => <TwoLines title={row.name} text={row.description} />,
    },
    {
      name: "Feature",
      field: "feature",
      cell: ({ row }) => getRefName(row.feature) ?? "—",
    },
    {
      name: "Shown",
      field: "category",
      isSortable: true,
      cell: ({ row }) =>
        row.category === "single-time" ? "Once" : "Every time",
    },
    {
      name: "Buttons",
      field: "actions",
      cell: ({ row }) => row.actions?.length ?? 0,
    },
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

export default FeaturePopupsDataTableSection;
