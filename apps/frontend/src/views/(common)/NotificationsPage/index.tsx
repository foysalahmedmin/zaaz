"use client";

import NotificationsDataTableSection from "@/components/(common)/notifications-page/NotificationsDataTableSection";
import NotificationViewModal from "@/components/modals/NotificationViewModal";
import ListFilters from "@/components/partials/ListFilters";
import PageHeader from "@/components/sections/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import useList from "@/hooks/states/useList";
import useRecordDialog from "@/hooks/states/useRecordDialog";
import useAlert from "@/hooks/ui/useAlert";
import useListMutation from "@/hooks/utils/useListMutation";
import {
  deleteAllSelfNotificationRecipients,
  deleteNotificationRecipientBySelf,
  fetchNotificationRecipientsBySelf,
  readAllNotificationRecipientBySelf,
  updateNotificationRecipientBySelf,
} from "@/services/notification-recipient.service";
import type { TNotificationRecipient } from "@/types/notification-recipient";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

// The page itself, and the list and the number at the bell
const queryKeys = [
  ["notifications-full"],
  ["notifications-initial"],
  ["notifications-count"],
];

const NotificationsPage = () => {
  const list = useList();
  const confirm = useAlert();
  const view = useRecordDialog<TNotificationRecipient>();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["notifications-full", list.params],
    queryFn: () => fetchNotificationRecipientsBySelf(list.params),
    placeholderData: keepPreviousData,
  });

  const { mutate: markAsRead } = useListMutation({
    run: (id: string) =>
      updateNotificationRecipientBySelf(id, { is_read: true }),
    queryKeys,
  });
  const readAll = useListMutation({
    run: readAllNotificationRecipientBySelf,
    done: "All notifications are read",
    queryKeys,
  });
  const { mutate: remove } = useListMutation({
    run: deleteNotificationRecipientBySelf,
    done: "Notification deleted",
    queryKeys,
  });
  const removeAll = useListMutation({
    run: deleteAllSelfNotificationRecipients,
    done: "All notifications deleted",
    queryKeys,
  });

  const onRemoveAll = async () => {
    const isConfirmed = await confirm({
      title: "Delete all notifications?",
      message: "This cannot be undone.",
      confirmText: "Delete all",
    });
    if (isConfirmed) removeAll.mutate();
  };

  const onView = (recipient: TNotificationRecipient) => {
    view.open(recipient);
    if (!recipient.is_read) markAsRead(recipient._id);
  };

  const isEmpty = !list.isFiltered && !data?.meta?.total;

  return (
    <main className="space-y-6">
      <PageHeader
        name="Notifications"
        slot={
          <>
            <Button
              variant="outline"
              disabled={isEmpty}
              isLoading={readAll.isPending}
              onClick={() => readAll.mutate()}
            >
              Mark all as read
            </Button>
            <Button
              variant="outline"
              className="[--accent:var(--destructive)]"
              disabled={isEmpty}
              isLoading={removeAll.isPending}
              onClick={onRemoveAll}
            >
              Delete all
            </Button>
          </>
        }
      />
      <ListFilters
        list={list}
        fields={[
          {
            name: "is_read",
            label: "Status",
            options: [
              ["false", "Unread"],
              ["true", "Read"],
            ],
          },
        ]}
      />
      <Card>
        <Card.Content>
          <NotificationsDataTableSection
            data={data?.data}
            isLoading={isLoading}
            isError={isError}
            onRead={markAsRead}
            onDelete={remove}
            onView={onView}
            state={{ ...list.table, total: data?.meta?.total }}
          />
        </Card.Content>
      </Card>
      <NotificationViewModal
        recipient={view.record}
        isOpen={view.isOpen}
        setIsOpen={view.setIsOpen}
      />
    </main>
  );
};

export default NotificationsPage;
