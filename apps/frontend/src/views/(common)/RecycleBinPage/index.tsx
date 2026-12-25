"use client";

import ListFilters from "@/components/partials/ListFilters";
import RowActions from "@/components/partials/RowActions";
import TwoLines from "@/components/partials/TwoLines";
import PageHeader from "@/components/sections/PageHeader";
import { Card } from "@/components/ui/Card";
import DataTable, { type TColumn } from "@/components/ui/DataTable";
import useList from "@/hooks/states/useList";
import useAlert from "@/hooks/ui/useAlert";
import useListMutation from "@/hooks/utils/useListMutation";
import { cn } from "@/lib/utils";
import {
  deleteRecordPermanent,
  fetchDeletedRecords,
  restoreRecord,
  type TDeletedRecord,
} from "@/services/recycle-bin.service";
import { formatDateTime, formatNumber, formatPrice } from "@/utils/format";
import getRefName from "@/utils/getRefName";
import { useQueries, useQuery } from "@tanstack/react-query";
import { RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";

type TType = {
  /** The last part of the API address, and the key of its list. */
  path: string;
  label: string;
  title?: (row: TDeletedRecord) => unknown;
  text?: (row: TDeletedRecord) => unknown;
};

const TYPES: TType[] = [
  { path: "users", label: "Users", text: (row) => row.email },
  { path: "packages", label: "Packages" },
  {
    path: "package-transactions",
    label: "Package transactions",
    title: (row) => getRefName(row.package) ?? "Package",
    text: (row) => `${formatNumber(Number(row.credits))} credits`,
  },
  {
    path: "payment-transactions",
    label: "Payment transactions",
    title: (row) => formatPrice(Number(row.amount), String(row.currency)),
    text: (row) => row.gateway_transaction_id,
  },
  { path: "payment-methods", label: "Payment methods" },
  {
    path: "intervals",
    label: "Intervals",
    text: (row) => `${row.duration} days`,
  },
  { path: "features", label: "Features" },
  {
    path: "feature-endpoints",
    label: "Feature endpoints",
    text: (row) => `${row.method} ${row.endpoint}`,
  },
  { path: "feature-popups", label: "Feature popups" },
  { path: "ai-models", label: "AI models" },
  {
    path: "billing-settings",
    label: "Credit prices",
    title: (row) => `$${row.credit_price} per credit`,
  },
  {
    path: "credits-profits",
    label: "Profit rates",
    text: (row) => `${row.percentage}%`,
  },
  {
    path: "contacts",
    label: "Messages",
    title: (row) => row.subject,
    text: (row) => row.email,
  },
  {
    path: "files",
    label: "Files",
    title: (row) => row.name || row.originalname,
    text: (row) => row.mimetype,
  },
];

const RecycleBinPage = () => {
  const list = useList();
  const confirm = useAlert();
  const [type, setType] = useState(TYPES[0]);
  const { path } = type;

  const counts = useQueries({
    queries: TYPES.map((item) => ({
      queryKey: [item.path, "deleted", "count"],
      queryFn: () => fetchDeletedRecords(item.path, { is_count_only: true }),
      staleTime: 60_000,
    })),
    combine: (results) => results.map(({ data }) => data?.meta?.total),
  });

  const { data, isLoading, isError } = useQuery({
    queryKey: [path, "deleted", list.params],
    queryFn: () => fetchDeletedRecords(path, list.params),
  });

  // The normal list of this type changes as well
  const queryKeys = [[path]];
  const restore = useListMutation({
    run: (id: string) => restoreRecord(path, id),
    done: "Restored",
    queryKeys,
  });
  const remove = useListMutation({
    run: (id: string) => deleteRecordPermanent(path, id),
    done: "Deleted forever",
    queryKeys,
  });

  const getTitle = (row: TDeletedRecord) =>
    String((type.title ? type.title(row) : row.name) ?? "—");
  const getText = (row: TDeletedRecord) =>
    String((type.text ? type.text(row) : row.value) ?? "");

  const onRemove = async (row: TDeletedRecord) => {
    const isConfirmed = await confirm({
      title: `Delete “${getTitle(row)}” forever?`,
      message: "This cannot be undone.",
      confirmText: "Delete forever",
    });
    if (isConfirmed) remove.mutate(row._id);
  };

  const columns: TColumn<TDeletedRecord>[] = [
    {
      name: "Item",
      field: "name",
      cell: ({ row }) => <TwoLines title={getTitle(row)} text={getText(row)} />,
    },
    {
      name: "Created",
      field: "created_at",
      isSortable: true,
      cell: ({ row }) => formatDateTime(row.created_at),
    },
    {
      name: "Deleted",
      field: "updated_at",
      isSortable: true,
      cell: ({ row }) => formatDateTime(row.updated_at),
    },
    {
      name: "Actions",
      field: "_id",
      cell: ({ row }) => (
        <RowActions
          actions={[
            {
              label: "Restore",
              icon: RotateCcw,
              onClick: () => restore.mutate(row._id),
              isDisabled: restore.isPending,
            },
            {
              label: "Delete forever",
              icon: Trash2,
              onClick: () => onRemove(row),
              isDanger: true,
              isDisabled: remove.isPending,
            },
          ]}
        />
      ),
    },
  ];

  return (
    <main className="space-y-6">
      <PageHeader
        name="Recycle Bin"
        description="Deleted items stay here until you restore them or delete them forever."
      />
      <div
        role="group"
        aria-label="Type of item"
        className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap"
      >
        {TYPES.map((item, index) => (
          <button
            key={item.path}
            type="button"
            aria-pressed={item === type}
            onClick={() => {
              setType(item);
              list.table.setPage(1);
            }}
            className={cn(
              "focus-visible:ring-accent flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-md border px-3 text-sm outline-none focus-visible:ring-2",
              item === type
                ? "bg-accent text-accent-foreground border-accent"
                : "bg-card hover:bg-muted",
            )}
          >
            {item.label}
            <span className="tabular-nums opacity-70">
              {counts[index] ?? "–"}
            </span>
          </button>
        ))}
      </div>
      <ListFilters list={list} />
      <Card>
        <Card.Content>
          <DataTable
            status={isLoading ? "loading" : isError ? "error" : "success"}
            columns={columns}
            data={data?.data ?? []}
            state={{ ...list.table, total: data?.meta?.total }}
          />
        </Card.Content>
      </Card>
    </main>
  );
};

export default RecycleBinPage;
