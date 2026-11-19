"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Send,
  Code2,
  Smile,
  X,
  AtSign,
  Sparkles,
} from "lucide-react";
import { ChatMessage } from "./MessageItem";

interface ComposerProps {
  channelName: string;
  replyTarget: ChatMessage | null;
  typingUsers: string[];
  isDisabled?: boolean;
  onSendMessage: (content: string) => void;
  onClearReply: () => void;
  onTyping: (isTyping: boolean) => void;
}

const EMOJI_QUICK_LIST = ["👍", "🔥", "🚀", "💡", "😂", "❤️", "🎉", "👀"];

export function Composer({
  channelName,
  replyTarget,
  typingUsers,
  isDisabled = false,
  onSendMessage,
  onClearReply,
  onTyping,
}: ComposerProps) {
  const [content, setContent] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const typingTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Focus textarea when reply target changes
    if (replyTarget && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [replyTarget]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setContent(val);

    // Notify typing status
    onTyping(true);
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      onTyping(false);
    }, 1500);

    // Auto-grow textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    if (!content.trim() || isDisabled) return;
    onSendMessage(content.trim());
    setContent("");
    onTyping(false);
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const insertSnippetTemplate = () => {
    const template = "```typescript\n// Write or paste code snippet here\n\n```";
    setContent((prev) => (prev ? `${prev}\n${template}` : template));
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const insertEmoji = (emoji: string) => {
    setContent((prev) => `${prev}${emoji} `);
    setShowEmojiPicker(false);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  return (
    <div className="p-3 bg-[#0E131F] border-t border-[#1E2638]">
      {/* Reply Banner */}
      {replyTarget && (
        <div className="flex items-center justify-between px-3 py-1.5 mb-2 bg-[#141A26] rounded border border-[#1E2638] text-xs">
          <div className="flex items-center gap-2 truncate">
            <span className="text-slate-400">Replying to</span>
            <span className="font-semibold text-cyan-400">@{replyTarget.user.username}</span>
            <span className="text-slate-400 truncate max-w-sm">"{replyTarget.content}"</span>
          </div>
          <button
            type="button"
            onClick={onClearReply}
            className="text-slate-400 hover:text-white p-0.5 rounded hover:bg-[#1E2638] transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Input Box */}
      <div className="relative rounded-lg border border-[#1E2638] bg-[#121722] focus-within:border-cyan-500/60 transition-colors">
        <textarea
          ref={textareaRef}
          value={content}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          disabled={isDisabled}
          rows={1}
          placeholder={
            isDisabled
              ? "Reconnecting to chat..."
              : `Message #${channelName || "channel"} (Enter to send, Shift+Enter for new line)`
          }
          className="w-full bg-transparent px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none resize-none min-h-[44px] max-h-[160px] font-sans"
        />

        {/* Action Toolbar */}
        <div className="flex items-center justify-between px-2.5 py-1.5 border-t border-[#182030]/80">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={insertSnippetTemplate}
              className="p-1.5 rounded text-slate-400 hover:text-cyan-400 hover:bg-[#1A2232] transition-colors"
              title="Insert code snippet"
            >
              <Code2 className="h-4 w-4" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className="p-1.5 rounded text-slate-400 hover:text-amber-400 hover:bg-[#1A2232] transition-colors"
                title="Add emoji"
              >
                <Smile className="h-4 w-4" />
              </button>

              {showEmojiPicker && (
                <div className="absolute bottom-full left-0 mb-2 p-1.5 bg-[#121722] border border-[#1E2638] rounded-lg shadow-xl flex gap-1 z-30">
                  {EMOJI_QUICK_LIST.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => insertEmoji(em)}
                      className="p-1 text-base hover:scale-125 transition-transform"
                    >
                      {em}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!content.trim() || isDisabled}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white font-medium text-xs transition-colors disabled:opacity-40 disabled:hover:bg-cyan-600"
          >
            <span>Send</span>
            <Send className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Typing Indicator */}
      <div className="h-4 mt-1 px-1 flex items-center">
        {typingUsers.length > 0 && (
          <span className="text-[11px] text-slate-400 font-mono animate-pulse">
            {typingUsers.length === 1
              ? `${typingUsers[0]} is typing...`
              : `${typingUsers.slice(0, 2).join(", ")} and others are typing...`}
          </span>
        )}
      </div>
    </div>
  );
}
