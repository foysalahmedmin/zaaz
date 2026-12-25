"use client";

import RowActions from "@/components/partials/RowActions";
import TwoLines from "@/components/partials/TwoLines";
import { Badge } from "@/components/ui/Badge";
import type { TColumn, TState } from "@/components/ui/DataTable";
import DataTable from "@/components/ui/DataTable";
import type { TNotificationRecipient } from "@/types/notification-recipient";
import { formatDateTime } from "@/utils/format";
import { Check, Eye, Trash2 } from "lucide-react";

type NotificationsDataTableSectionProps = {
  data?: TNotificationRecipient[];
  isLoading: boolean;
  isError?: boolean;
  onRead: (id: string) => void;
  onDelete: (id: string) => void;
  onView: (row: TNotificationRecipient) => void;
  state?: TState;
};

const NotificationsDataTableSection = ({
  data = [],
  isLoading,
  isError,
  onRead,
  onDelete,
  onView,
  state,
}: NotificationsDataTableSectionProps) => {
  const columns: TColumn<TNotificationRecipient>[] = [
    {
      name: "Notification",
      field: "notification",
      cell: ({ row }) => (
        <TwoLines
          title={row.notification?.title}
          text={row.notification?.message}
        />
      ),
    },
    {
      name: "Type",
      field: "metadata",
      cell: ({ row }) => (
        <span className="capitalize">{row.notification?.type}</span>
      ),
    },
    {
      name: "Status",
      field: "is_read",
      isSortable: true,
      cell: ({ row }) => (
        <Badge tone={row.is_read ? "neutral" : "primary"}>
          {row.is_read ? "Read" : "Unread"}
        </Badge>
      ),
    },
    {
      name: "Received",
      field: "created_at",
      isSortable: true,
      cell: ({ row }) => formatDateTime(row.created_at),
    },
    {
      name: "Actions",
      field: "_id",
      cell: ({ row }) => (
        <RowActions
          actions={[
            { label: "View", icon: Eye, onClick: () => onView(row) },
            !row.is_read && {
              label: "Mark as read",
              icon: Check,
              onClick: () => onRead(row._id),
            },
            {
              label: "Delete",
              icon: Trash2,
              onClick: () => onDelete(row._id),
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
      config={{ isViewSearch: false }}
    />
  );
};

export default NotificationsDataTableSection;
