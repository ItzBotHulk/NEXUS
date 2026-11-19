"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Bell,
  Check,
  CheckCheck,
  Swords,
  Trophy,
  Shield,
  AlertTriangle,
  Info,
  ExternalLink,
  RefreshCw,
  Trash2,
  Filter,
} from "lucide-react";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  link?: string | null;
  createdAt: string;
}

type FilterType = "ALL" | "UNREAD" | "BATTLES" | "SYSTEM";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>("ALL");
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
      }
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleMarkAllRead = async () => {
    try {
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAllRead: true }),
      });
      if (res.ok) {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      }
    } catch (err) {
      console.error("Failed to mark all as read:", err);
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      setProcessingId(id);
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
        );
      }
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
    } finally {
      setProcessingId(null);
    }
  };

  const filteredNotifications = notifications.filter((n) => {
    if (filter === "UNREAD") return !n.isRead;
    if (filter === "BATTLES") {
      return (
        n.title.toLowerCase().includes("battle") ||
        n.title.toLowerCase().includes("duel") ||
        n.message.toLowerCase().includes("arena")
      );
    }
    if (filter === "SYSTEM") {
      return n.type === "INFO" || n.type === "SUCCESS";
    }
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const getTypeIcon = (type: string, title: string) => {
    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes("battle") || lowerTitle.includes("duel")) {
      return <Swords className="w-4 h-4 text-[#C084FC]" />;
    }
    if (lowerTitle.includes("rating") || lowerTitle.includes("tier")) {
      return <Trophy className="w-4 h-4 text-[#F59E0B]" />;
    }
    if (type === "SUCCESS") {
      return <Check className="w-4 h-4 text-[#10B981]" />;
    }
    if (type === "WARNING") {
      return <AlertTriangle className="w-4 h-4 text-[#F43F5E]" />;
    }
    return <Info className="w-4 h-4 text-[#00C8E5]" />;
  };

  const formatTimestamp = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / (1000 * 60));
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#1E2430]">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#EEF1F5] tracking-tight flex items-center gap-2.5">
            <Bell className="w-6 h-6 text-[#00C8E5]" /> Notifications & Activity
          </h1>
          <p className="text-xs text-[#9EABC0] mt-1">
            Real-time alerts for 1v1 battle invitations, rating advancements, and contest deadlines.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#181C26] hover:bg-[#202636] border border-[#2B3547] text-xs font-semibold text-[#EEF1F5] transition-colors"
            >
              <CheckCheck className="w-3.5 h-3.5 text-[#00C8E5]" />
              <span>Mark All Read</span>
            </button>
          )}

          <button
            onClick={fetchNotifications}
            title="Refresh notifications"
            className="p-2 rounded-lg bg-[#181C26] hover:bg-[#202636] border border-[#2B3547] text-[#9EABC0] hover:text-white transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-[#00C8E5]" : ""}`} />
          </button>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <Filter className="w-3.5 h-3.5 text-[#9EABC0] mr-1 shrink-0" />
        {[
          { key: "ALL", label: "All Activity", count: notifications.length },
          { key: "UNREAD", label: "Unread", count: unreadCount },
          { key: "BATTLES", label: "Battles & Duels" },
          { key: "SYSTEM", label: "System Updates" },
        ].map((tab) => {
          const isActive = filter === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key as FilterType)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-semibold transition-all whitespace-nowrap ${
                isActive
                  ? "bg-[#00C8E5] text-[#0A0D12]"
                  : "bg-[#181C26] text-[#9EABC0] hover:text-white border border-[#2B3547]"
              }`}
            >
              <span>{tab.label}</span>
              {typeof tab.count === "number" && tab.count > 0 && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                    isActive ? "bg-[#0A0D12] text-[#00C8E5]" : "bg-[#252E3E] text-white"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Notifications List */}
      <div className="bg-[#12161F] border border-[#1E2430] rounded-xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-12 text-center space-y-3">
            <RefreshCw className="w-6 h-6 animate-spin text-[#00C8E5] mx-auto" />
            <div className="text-xs text-[#9EABC0]">Loading your notifications...</div>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <CheckCheck className="w-8 h-8 text-[#10B981] mx-auto opacity-70" />
            <div className="text-sm font-bold text-white">All caught up!</div>
            <div className="text-xs text-[#9EABC0] max-w-sm mx-auto">
              {filter === "UNREAD"
                ? "You have zero unread notifications."
                : "No activity notifications match the selected category."}
            </div>
          </div>
        ) : (
          <div className="divide-y divide-[#1E2430]">
            {filteredNotifications.map((n) => {
              const icon = getTypeIcon(n.type, n.title);

              return (
                <div
                  key={n.id}
                  className={`p-4 flex items-start justify-between gap-4 transition-colors ${
                    !n.isRead ? "bg-[#00C8E5]/5 border-l-4 border-[#00C8E5]" : "hover:bg-[#161C27]"
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#181C26] border border-[#2B3547] flex items-center justify-center shrink-0 mt-0.5">
                      {icon}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#EEF1F5] truncate">
                          {n.title}
                        </span>
                        {!n.isRead && (
                          <span className="w-2 h-2 rounded-full bg-[#00C8E5] shrink-0" />
                        )}
                      </div>

                      <p className="text-xs text-[#9EABC0] mt-1 leading-relaxed">
                        {n.message}
                      </p>

                      <div className="text-[10px] text-[#9EABC0]/60 mt-2 font-mono">
                        {formatTimestamp(n.createdAt)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 pt-0.5">
                    {n.link && (
                      <Link
                        href={n.link}
                        className="px-2.5 py-1 rounded-lg bg-[#181C26] hover:bg-[#202636] border border-[#2B3547] text-xs text-[#00C8E5] font-semibold flex items-center gap-1 transition-colors"
                      >
                        <span>View</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    )}

                    {!n.isRead && (
                      <button
                        onClick={() => handleMarkAsRead(n.id)}
                        disabled={processingId === n.id}
                        title="Mark as read"
                        className="p-1.5 rounded-lg bg-[#181C26] hover:bg-[#202636] border border-[#2B3547] text-[#9EABC0] hover:text-white transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
