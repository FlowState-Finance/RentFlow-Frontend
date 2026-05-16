"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, AlertTriangle, Clock, CheckCircle, FileText, Info } from "lucide-react";
import toast from "react-hot-toast";
import { Layout } from "@/components/layout/Layout";
import { Card, Button, EmptyState, Spinner } from "@/components/ui";
import { useWalletStore } from "@/store/wallet";
import { getNotifications, markNotificationRead, markAllNotificationsRead } from "@/lib/api";
import { formatRelativeDate } from "@/lib/utils";
import type { Notification } from "@/types";
import { cn } from "@/lib/utils";

export default function NotificationsPage() {
  const { address } = useWalletStore();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!address) return;
    getNotifications(address).then((data) => {
      setNotifications(data);
      setLoading(false);
    });
  }, [address]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAllRead = async () => {
    if (!address) return;
    await markAllNotificationsRead(address);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    toast.success("All notifications marked as read");
  };

  const handleMarkRead = async (id: string) => {
    await markNotificationRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  return (
    <Layout unreadCount={unreadCount}>
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-100">Notifications</h1>
            {unreadCount > 0 && (
              <p className="text-sm text-gray-500 mt-0.5">{unreadCount} unread</p>
            )}
          </div>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" onClick={handleMarkAllRead}>
              <CheckCheck className="h-4 w-4" />
              Mark all read
            </Button>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Spinner size="lg" className="text-brand-500" />
          </div>
        ) : notifications.length === 0 ? (
          <EmptyState
            icon={<Bell className="h-10 w-10" />}
            title="No notifications"
            description="You're all caught up. Alerts will appear here."
          />
        ) : (
          <Card className="p-0 overflow-hidden">
            <div className="divide-y divide-gray-800">
              {notifications.map((notif) => (
                <NotificationItem
                  key={notif.id}
                  notification={notif}
                  onRead={handleMarkRead}
                />
              ))}
            </div>
          </Card>
        )}
      </div>
    </Layout>
  );
}

function NotificationItem({
  notification,
  onRead,
}: {
  notification: Notification;
  onRead: (id: string) => void;
}) {
  const icons: Record<Notification["type"], React.ReactNode> = {
    overdue: <AlertTriangle className="h-4 w-4 text-red-400" />,
    upcoming: <Clock className="h-4 w-4 text-amber-400" />,
    paid: <CheckCircle className="h-4 w-4 text-emerald-400" />,
    agreement: <FileText className="h-4 w-4 text-brand-400" />,
    system: <Info className="h-4 w-4 text-gray-400" />,
  };

  const iconBg: Record<Notification["type"], string> = {
    overdue: "bg-red-500/10",
    upcoming: "bg-amber-500/10",
    paid: "bg-emerald-500/10",
    agreement: "bg-brand-500/10",
    system: "bg-gray-500/10",
  };

  return (
    <div
      className={cn(
        "flex gap-4 px-5 py-4 transition-colors",
        !notification.read && "bg-brand-500/5",
        notification.agreementId && "cursor-pointer hover:bg-gray-800/60"
      )}
      onClick={() => {
        if (!notification.read) onRead(notification.id);
      }}
    >
      <div className={cn("mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg", iconBg[notification.type])}>
        {icons[notification.type]}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className={cn("text-sm font-medium", notification.read ? "text-gray-400" : "text-gray-100")}>
            {notification.title}
          </p>
          <span className="text-xs text-gray-600 whitespace-nowrap flex-shrink-0">
            {formatRelativeDate(notification.createdAt)}
          </span>
        </div>
        <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{notification.message}</p>
        {notification.agreementId && (
          <Link
            href={`/agreements/${notification.agreementId}`}
            className="mt-2 inline-block text-xs text-brand-400 hover:text-brand-300"
            onClick={(e) => e.stopPropagation()}
          >
            View Agreement →
          </Link>
        )}
      </div>
      {!notification.read && (
        <div className="mt-2 h-2 w-2 flex-shrink-0 rounded-full bg-brand-500" />
      )}
    </div>
  );
}
