"use client";

import RowActions from "@/components/partials/RowActions";
import TwoLines from "@/components/partials/TwoLines";
import { ActiveBadge } from "@/components/ui/Badge";
import type { TColumn } from "@/components/ui/DataTable";
import DataTable from "@/components/ui/DataTable";
import type { TFeatureEndpoint } from "@/types/feature-endpoint.type";
import { formatNumber } from "@/utils/format";
import { Eye, Pencil, Trash2 } from "lucide-react";

type FeatureEndpointsDataTableSectionProps = {
  data?: TFeatureEndpoint[];
  isLoading: boolean;
  isError?: boolean;
  onEdit: (row: TFeatureEndpoint) => void;
  onDelete: (row: TFeatureEndpoint) => void;
  onView: (row: TFeatureEndpoint) => void;
};

const FeatureEndpointsDataTableSection = ({
  data = [],
  isLoading,
  isError,
  onEdit,
  onDelete,
  onView,
}: FeatureEndpointsDataTableSectionProps) => {
  const columns: TColumn<TFeatureEndpoint>[] = [
    {
      name: "Name",
      field: "name",
      isSortable: true,
      isSearchable: true,
      cell: ({ row }) => <TwoLines title={row.name} text={row.description} />,
    },
    {
      name: "Endpoint",
      field: "endpoint",
      isSortable: true,
      isSearchable: true,
      cell: ({ row }) => (
        <code className="text-xs">
          {row.method} {row.endpoint}
        </code>
      ),
    },
    {
      name: "Minimum credits",
      field: "min_credits",
      isSortable: true,
      cell: ({ row }) => formatNumber(row.min_credits),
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
    />
  );
};

export default FeatureEndpointsDataTableSection;
