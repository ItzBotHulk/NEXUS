"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Smile,
  Reply,
  Copy,
  Check,
  Code2,
  Trash2,
  Edit3,
  ExternalLink,
  Clock,
  AlertCircle,
} from "lucide-react";

export interface MessageUser {
  id: string;
  username: string;
  image?: string | null;
  role?: string;
  profile?: {
    currentRank?: string;
    rating?: number;
  };
}

export interface ChatMessage {
  id: string;
  channelId: string;
  userId: string;
  content: string;
  createdAt: string;
  user: MessageUser;
  replyTo?: {
    id: string;
    username: string;
    content: string;
  } | null;
  reactions?: Record<string, string[]>;
  pending?: boolean;
  failed?: boolean;
  clientTempId?: string;
}

interface MessageItemProps {
  message: ChatMessage;
  isGrouped?: boolean;
  currentUserId?: string;
  onReply?: (message: ChatMessage) => void;
  onReact?: (messageId: string, emoji: string) => void;
  onDelete?: (messageId: string) => void;
  onEdit?: (messageId: string, newContent: string) => void;
  onOpenInStudio?: (code: string) => void;
}

const EMOJI_OPTIONS = ["👍", "❤️", "🚀", "🔥", "💡"];

function formatTime(isoString: string): string {
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

// Parses markdown code blocks: ```lang ... ```
function parseMessageContent(
  content: string,
  onCopyCode: (code: string) => void,
  copiedCode: string | null,
  onOpenStudio?: (code: string) => void
) {
  const codeBlockRegex = /```([a-zA-Z0-9_+-]*)\n?([\s\S]*?)```/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    const textBefore = content.substring(lastIndex, match.index);
    if (textBefore) {
      parts.push(
        <span key={`text-${lastIndex}`} className="whitespace-pre-wrap break-words">
          {textBefore}
        </span>
      );
    }

    const language = match[1]?.trim() || "code";
    const code = match[2] || "";
    const isCopied = copiedCode === code;

    parts.push(
      <div
        key={`code-${match.index}`}
        className="my-2 rounded border border-[#1E2638] bg-[#0A0D14] overflow-hidden"
      >
        <div className="flex items-center justify-between px-3 py-1.5 bg-[#121722] border-b border-[#1E2638] text-xs font-mono text-slate-400">
          <span className="uppercase text-[11px] tracking-wide text-cyan-400">{language}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onCopyCode(code)}
              className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-white px-2 py-0.5 rounded hover:bg-[#1E2638] transition-colors"
              title="Copy code"
            >
              {isCopied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => onOpenStudio?.(code)}
              className="inline-flex items-center gap-1 text-[11px] text-cyan-400 hover:text-cyan-300 px-2 py-0.5 rounded hover:bg-cyan-950/40 transition-colors"
              title="Open in Problem Studio"
            >
              <ExternalLink className="h-3 w-3" />
              <span>Open in studio</span>
            </button>
          </div>
        </div>
        <pre className="p-3 text-xs font-mono text-slate-200 overflow-x-auto selection:bg-cyan-900 selection:text-white">
          <code>{code}</code>
        </pre>
      </div>
    );

    lastIndex = match.index + match[0].length;
  }

  const remaining = content.substring(lastIndex);
  if (remaining) {
    parts.push(
      <span key={`text-${lastIndex}`} className="whitespace-pre-wrap break-words">
        {remaining}
      </span>
    );
  }

  return parts;
}

export function MessageItem({
  message,
  isGrouped = false,
  currentUserId,
  onReply,
  onReact,
  onDelete,
  onEdit,
  onOpenInStudio,
}: MessageItemProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);

  const isAuthor = currentUserId && message.userId === currentUserId;
  const username = message.user?.username || "Unknown User";

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleSaveEdit = () => {
    if (editContent.trim() && editContent !== message.content) {
      onEdit?.(message.id, editContent.trim());
    }
    setIsEditing(false);
  };

  return (
    <div
      className={`group relative flex gap-3 px-4 py-1 hover:bg-[#121722]/60 transition-colors ${
        message.pending ? "opacity-60" : ""
      } ${message.failed ? "bg-rose-950/20" : ""}`}
    >
      {/* Avatar or Grouped Spacer */}
      <div className="w-9 flex-shrink-0 pt-0.5">
        {!isGrouped ? (
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-600 to-blue-700 flex items-center justify-center font-bold text-xs text-white shadow-sm overflow-hidden select-none">
            {message.user?.image ? (
              <img
                src={message.user.image}
                alt={username}
                className="w-full h-full object-cover"
              />
            ) : (
              username.slice(0, 2).toUpperCase()
            )}
          </div>
        ) : (
          <span className="hidden group-hover:inline-block text-[10px] font-mono text-slate-500 pl-1 select-none">
            {formatTime(message.createdAt)}
          </span>
        )}
      </div>

      {/* Message Body */}
      <div className="flex-1 min-w-0">
        {/* Reply Preview */}
        {message.replyTo && (
          <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1 pl-2 border-l-2 border-[#2A344A]">
            <Reply className="h-3 w-3 rotate-180 text-slate-500" />
            <span className="font-semibold text-slate-300">@{message.replyTo.username}</span>
            <span className="truncate text-slate-500 max-w-md">{message.replyTo.content}</span>
          </div>
        )}

        {/* Header (Username, Rating, Timestamp) */}
        {!isGrouped && (
          <div className="flex items-baseline gap-2 mb-0.5 flex-wrap">
            {/* Full username with native tooltip */}
            <span
              className="text-sm font-semibold text-white hover:underline cursor-pointer tracking-tight max-w-[200px] truncate"
              title={username}
            >
              {username}
            </span>

            {/* Rating badge if available */}
            {message.user?.profile?.rating != null && (
              <span className="font-mono text-[11px] font-medium px-1.5 py-0.2 rounded bg-[#161D2B] text-cyan-400 border border-[#222E42]">
                {message.user.profile.rating}
              </span>
            )}

            {/* Timestamp */}
            <span className="text-[11px] font-mono text-slate-500">
              {formatTime(message.createdAt)}
            </span>

            {message.pending && (
              <span className="inline-flex items-center gap-1 text-[10px] text-amber-400 font-mono">
                <Clock className="h-3 w-3 animate-spin" /> Sending...
              </span>
            )}

            {message.failed && (
              <span className="inline-flex items-center gap-1 text-[10px] text-rose-400 font-mono">
                <AlertCircle className="h-3 w-3" /> Failed to send
              </span>
            )}
          </div>
        )}

        {/* Content or Edit Form */}
        {isEditing ? (
          <div className="mt-1 space-y-2">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full rounded bg-[#0A0D14] border border-[#26334D] p-2 text-sm text-slate-100 font-sans focus:outline-none focus:border-cyan-500 resize-none min-h-[60px]"
              autoFocus
            />
            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={handleSaveEdit}
                className="px-2.5 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-medium"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setEditContent(message.content);
                }}
                className="px-2.5 py-1 rounded bg-[#1B2230] text-slate-300 hover:text-white"
              >
                Cancel
              </button>
              <span className="text-slate-500">escape to cancel • enter to save</span>
            </div>
          </div>
        ) : (
          <div className="text-sm text-slate-200 leading-relaxed font-sans select-text">
            {parseMessageContent(message.content, handleCopyCode, copiedCode, onOpenInStudio)}
          </div>
        )}

        {/* Emoji Reactions */}
        {message.reactions && Object.keys(message.reactions).length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-1.5">
            {Object.entries(message.reactions).map(([emoji, userIds]) => {
              if (!userIds || userIds.length === 0) return null;
              const hasReacted = currentUserId ? userIds.includes(currentUserId) : false;
              return (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => onReact?.(message.id, emoji)}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs border transition-colors ${
                    hasReacted
                      ? "bg-cyan-950/60 border-cyan-500/50 text-cyan-300"
                      : "bg-[#141A26] border-[#1E2638] text-slate-400 hover:border-slate-600"
                  }`}
                >
                  <span>{emoji}</span>
                  <span className="font-mono text-[11px] font-medium">{userIds.length}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Hover Action Floating Bar */}
      <div className="absolute right-4 -top-3 hidden group-hover:flex items-center gap-0.5 rounded border border-[#1E2638] bg-[#121722] p-0.5 shadow-lg shadow-black/40 z-10">
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#1C2433] transition-colors"
            title="Add reaction"
          >
            <Smile className="h-3.5 w-3.5" />
          </button>

          {showEmojiPicker && (
            <div className="absolute right-0 bottom-full mb-1 flex items-center gap-1 p-1 bg-[#121722] border border-[#1E2638] rounded shadow-xl z-20">
              {EMOJI_OPTIONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => {
                    onReact?.(message.id, emoji);
                    setShowEmojiPicker(false);
                  }}
                  className="p-1 text-base hover:scale-125 transition-transform"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </div>

        {onReply && (
          <button
            type="button"
            onClick={() => onReply(message)}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#1C2433] transition-colors"
            title="Reply"
          >
            <Reply className="h-3.5 w-3.5" />
          </button>
        )}

        {isAuthor && onEdit && (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#1C2433] transition-colors"
            title="Edit message"
          >
            <Edit3 className="h-3.5 w-3.5" />
          </button>
        )}

        {isAuthor && onDelete && (
          <button
            type="button"
            onClick={() => onDelete(message.id)}
            className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition-colors"
            title="Delete message"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
