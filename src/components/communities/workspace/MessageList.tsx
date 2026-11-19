"use client";

import React, { forwardRef } from "react";
import { MessageSquare, ArrowUp, Loader2 } from "lucide-react";
import { MessageItem, ChatMessage } from "./MessageItem";

interface MessageListProps {
  messages: ChatMessage[];
  currentUserId?: string;
  hasMore?: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
  onReply?: (message: ChatMessage) => void;
  onReact?: (messageId: string, emoji: string) => void;
  onDelete?: (messageId: string) => void;
  onEdit?: (messageId: string, newContent: string) => void;
  onOpenInStudio?: (code: string) => void;
}

function formatDateSeparator(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (d.toDateString() === today.toDateString()) {
      return "Today";
    }
    if (d.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    }
    return d.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: d.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
    });
  } catch {
    return "Earlier";
  }
}

function isSameDay(dateStrA: string, dateStrB: string): boolean {
  try {
    const a = new Date(dateStrA).toDateString();
    const b = new Date(dateStrB).toDateString();
    return a === b;
  } catch {
    return false;
  }
}

function isWithinMinutes(dateStrA: string, dateStrB: string, minutes: number = 5): boolean {
  try {
    const diff = Math.abs(new Date(dateStrA).getTime() - new Date(dateStrB).getTime());
    return diff < minutes * 60 * 1000;
  } catch {
    return false;
  }
}

export const MessageList = forwardRef<HTMLDivElement, MessageListProps>(
  (
    {
      messages,
      currentUserId,
      hasMore,
      isLoadingMore,
      onLoadMore,
      onReply,
      onReact,
      onDelete,
      onEdit,
      onOpenInStudio,
    },
    ref
  ) => {
    if (messages.length === 0) {
      return (
        <div
          ref={ref}
          className="flex-1 overflow-y-auto flex flex-col items-center justify-center p-8 text-center"
        >
          <div className="w-12 h-12 rounded-full bg-[#121722] border border-[#1E2638] flex items-center justify-center mb-3">
            <MessageSquare className="h-6 w-6 text-slate-500" />
          </div>
          <h3 className="text-sm font-semibold text-slate-200">No messages yet</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-xs">
            Start the conversation or share a code snippet with your community.
          </p>
        </div>
      );
    }

    return (
      <div
        ref={ref}
        className="flex-1 overflow-y-auto px-1 py-4 space-y-1 scroll-smooth"
      >
        {/* Load more button */}
        {hasMore && (
          <div className="flex justify-center pb-2">
            <button
              type="button"
              onClick={onLoadMore}
              disabled={isLoadingMore}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium text-slate-400 hover:text-white bg-[#121722] border border-[#1E2638] hover:border-slate-600 transition-colors disabled:opacity-50"
            >
              {isLoadingMore ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin text-cyan-400" />
                  <span>Loading earlier messages...</span>
                </>
              ) : (
                <>
                  <ArrowUp className="h-3 w-3" />
                  <span>Load earlier messages</span>
                </>
              )}
            </button>
          </div>
        )}

        {messages.map((message, idx) => {
          const prev = idx > 0 ? messages[idx - 1] : null;
          const showDateSeparator = !prev || !isSameDay(prev.createdAt, message.createdAt);
          const isGrouped =
            !showDateSeparator &&
            prev &&
            prev.userId === message.userId &&
            isWithinMinutes(prev.createdAt, message.createdAt, 5);

          return (
            <React.Fragment key={message.id}>
              {showDateSeparator && (
                <div className="relative my-4 flex items-center justify-center">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-[#1E2638]" />
                  </div>
                  <span className="relative bg-[#0E131F] px-3 py-0.5 text-[11px] font-mono font-medium text-slate-400 rounded-full border border-[#1E2638]">
                    {formatDateSeparator(message.createdAt)}
                  </span>
                </div>
              )}

              <MessageItem
                message={message}
                isGrouped={Boolean(isGrouped)}
                currentUserId={currentUserId}
                onReply={onReply}
                onReact={onReact}
                onDelete={onDelete}
                onEdit={onEdit}
                onOpenInStudio={onOpenInStudio}
              />
            </React.Fragment>
          );
        })}
      </div>
    );
  }
);

MessageList.displayName = "MessageList";
