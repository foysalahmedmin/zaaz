"use client";

import { ActiveBadge } from "@/components/ui/Badge";
import type { TColumn } from "@/components/ui/DataTable";
import DataTable from "@/components/ui/DataTable";
import type { TCreditsProfitHistory } from "@/types/credits-profit-history.type";
import { formatDateTime } from "@/utils/format";
import React from "react";

type CreditsProfitHistoriesDataTableSectionProps = {
  data?: TCreditsProfitHistory[];
  isLoading: boolean;
  isError: boolean;
};

const CreditsProfitHistoriesDataTableSection: React.FC<
  CreditsProfitHistoriesDataTableSectionProps
> = ({ data = [], isLoading, isError }) => {
  const columns: TColumn<TCreditsProfitHistory>[] = [
    {
      name: "Saved",
      field: "created_at",
      isSortable: true,
      cell: ({ row }) => formatDateTime(row.created_at),
    },
    { name: "Name", field: "name", isSortable: true, isSearchable: true },
    {
      name: "Profit",
      field: "percentage",
      isSortable: true,
      cell: ({ row }) => `${row.percentage}%`,
    },
    {
      name: "Status",
      field: "is_active",
      cell: ({ row }) => <ActiveBadge isActive={row.is_active} />,
    },
  ];

  return (
    <div>
      <DataTable
        status={isLoading ? "loading" : isError ? "error" : "success"}
        columns={columns}
        data={data || []}
      />
    </div>
  );
};

export default CreditsProfitHistoriesDataTableSection;
