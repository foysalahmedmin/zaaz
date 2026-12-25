"use client";

import RowActions from "@/components/partials/RowActions";
import TwoLines from "@/components/partials/TwoLines";
import type { TColumn, TState } from "@/components/ui/DataTable";
import DataTable from "@/components/ui/DataTable";
import type { TContact } from "@/types/contact.type";
import { formatDate } from "@/utils/format";
import { Eye, Trash2 } from "lucide-react";

type ContactsDataTableSectionProps = {
  data?: TContact[];
  isLoading: boolean;
  isError?: boolean;
  onView: (row: TContact) => void;
  onDelete: (row: TContact) => void;
  state?: TState;
};

const ContactsDataTableSection = ({
  data = [],
  isLoading,
  isError,
  onView,
  onDelete,
  state,
}: ContactsDataTableSectionProps) => {
  const columns: TColumn<TContact>[] = [
    {
      name: "From",
      field: "name",
      isSortable: true,
      cell: ({ row }) => <TwoLines title={row.name} text={row.email} />,
    },
    {
      name: "Message",
      field: "subject",
      isSortable: true,
      cell: ({ row }) => <TwoLines title={row.subject} text={row.message} />,
    },
    {
      name: "Received",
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
            { label: "View", icon: Eye, onClick: () => onView(row) },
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

export default ContactsDataTableSection;
