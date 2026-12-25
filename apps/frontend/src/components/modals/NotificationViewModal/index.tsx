"use client";

import RecordViewModal from "@/components/partials/RecordViewModal";
import { Button } from "@/components/ui/Button";
import type { TNotificationRecipient } from "@/types/notification-recipient";
import { formatDateTime } from "@/utils/format";
import Link from "next/link";

type NotificationViewModalProps = {
  recipient?: TNotificationRecipient | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const NotificationViewModal = ({
  recipient,
  isOpen,
  setIsOpen,
}: NotificationViewModalProps) => {
  if (!recipient) return null;

  const { notification, metadata, created_at } = recipient;
  const url = notification?.url ?? metadata?.url;

  return (
    <RecordViewModal
      title={notification?.title ?? "Notification"}
      items={[
        {
          label: "Message",
          value: (
            <p className="font-normal whitespace-pre-wrap">
              {notification?.message}
            </p>
          ),
          isWide: true,
        },
        { label: "Received", value: formatDateTime(created_at) },
        {
          label: "Priority",
          value: notification?.priority && (
            <span className="capitalize">{notification.priority}</span>
          ),
        },
      ]}
      isOpen={isOpen}
      setIsOpen={setIsOpen}
      actions={
        url && (
          <Button asChild>
            <Link href={url} onClick={() => setIsOpen(false)}>
              Open
            </Link>
          </Button>
        )
      }
    />
  );
};

export default NotificationViewModal;
