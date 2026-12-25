"use client";

import { ENV } from "@/config";
import useNotification from "@/hooks/states/useNotification";
import useUser from "@/hooks/states/useUser";
import { readSession } from "@/lib/session";
import { fetchNotificationRecipientsBySelf } from "@/services/notification-recipient.service";
import type { TNotificationRecipient } from "@/types/notification-recipient";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import type { Socket } from "socket.io-client";
import { io } from "socket.io-client";

const NotificationApplier = () => {
  const { user } = useUser();
  const userId = user.info?._id;
  const {
    setTotal,
    setUnread,
    setIsConnected,
    setNotification,
    setNotifications,
    updateNotification,
  } = useNotification();

  const { data } = useQuery({
    queryKey: ["notifications-initial"],
    queryFn: () => fetchNotificationRecipientsBySelf({ page: 1, limit: 12 }),
    enabled: Boolean(userId),
  });

  useEffect(() => {
    if (data?.data) {
      setNotifications(data.data as TNotificationRecipient[]);
      setUnread(Number(data?.meta?.statistics?.unread || 0));
      setTotal(Number(data?.meta?.total || 0));
    }
  }, [data, setNotifications, setUnread, setTotal]);

  useEffect(() => {
    if (!userId) return;

    const { origin, pathname } = new URL(ENV.api_url);
    const path = pathname === "/" ? "/socket.io" : pathname;

    const socket: Socket = io(origin, {
      // Read on every connect: the access token may have been renewed since
      auth: (send) => send({ token: readSession().token }),
      path,
    });

    socket.on("connect", () => {
      setIsConnected(true);
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
    });

    socket.on(
      "notification-recipient-created",
      (recipient: TNotificationRecipient) => {
        setNotification(recipient);

        if ("Notification" in window && Notification.permission === "granted") {
          new Notification(recipient.notification.title, {
            body: recipient.notification.message,
            icon: "/notification.svg",
          });
        }
      },
    );

    socket.on(
      "notification-recipient-updated",
      (data: { _id: string; read_at: string }) => {
        updateNotification(data);
      },
    );

    return () => {
      socket.disconnect();
    };
  }, [userId, setIsConnected, setNotification, updateNotification]);

  return null;
};

export default NotificationApplier;
