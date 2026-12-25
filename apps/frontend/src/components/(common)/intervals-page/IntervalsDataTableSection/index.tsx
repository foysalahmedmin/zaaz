"use client";

import RowActions from "@/components/partials/RowActions";
import TwoLines from "@/components/partials/TwoLines";
import { ActiveBadge } from "@/components/ui/Badge";
import type { TColumn, TState } from "@/components/ui/DataTable";
import DataTable from "@/components/ui/DataTable";
import type { TInterval } from "@/types/interval.type";
import { Eye, Pencil, Trash2 } from "lucide-react";

type IntervalsDataTableSectionProps = {
  data?: TInterval[];
  isLoading: boolean;
  isError?: boolean;
  onEdit: (row: TInterval) => void;
  onDelete: (row: TInterval) => void;
  onView: (row: TInterval) => void;
  state?: TState;
};

const IntervalsDataTableSection = ({
  data = [],
  isLoading,
  isError,
  onEdit,
  onDelete,
  onView,
  state,
}: IntervalsDataTableSectionProps) => {
  const columns: TColumn<TInterval>[] = [
    {
      name: "Name",
      field: "name",
      isSortable: true,
      cell: ({ row }) => <TwoLines title={row.name} text={row.description} />,
    },
    { name: "Days", field: "duration", isSortable: true },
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
            { label: "View", icon: Eye, onClick: () => onView(row) },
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

export default IntervalsDataTableSection;
