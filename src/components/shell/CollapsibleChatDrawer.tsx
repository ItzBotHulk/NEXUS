"use client";

import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, X, Send, Hash, FileCode, Check } from "lucide-react";
import { AvatarWithPresence } from "./AvatarWithPresence";

interface MessageItem {
  id: string;
  author: string;
  text: string;
  time: string;
  codeSnippet?: {
    problemTitle: string;
    language: string;
    runtime: string;
  };
}

interface CollapsibleChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  channelName?: string;
}

export function CollapsibleChatDrawer({
  isOpen,
  onClose,
  channelName = "general",
}: CollapsibleChatDrawerProps) {
  const [messages, setMessages] = useState<MessageItem[]>([
    {
      id: "m1",
      author: "dev_zenith",
      text: "Anyone tackling the hard DP problem tonight?",
      time: "10:40 AM",
    },
    {
      id: "m2",
      author: "alex_coder",
      text: "Just submitted Two Sum with a Map complement lookup!",
      time: "10:42 AM",
      codeSnippet: {
        problemTitle: "Two Sum",
        language: "JavaScript",
        runtime: "18 ms",
      },
    },
    {
      id: "m3",
      author: "nova_9",
      text: "Clean complement lookup. Good runtime!",
      time: "10:45 AM",
    },
  ]);

  const [inputVal, setInputVal] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;

    const newMsg: MessageItem = {
      id: "m-" + Date.now(),
      author: "alex_coder",
      text: inputVal.trim(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputVal("");
  };

  if (!isOpen) return null;

  return (
    <aside
      aria-label="Community side chat"
      className="w-80 h-full bg-surface-1 border-l border-rule flex flex-col z-30 select-none shrink-0"
    >
      {/* Header */}
      <div className="p-3 border-b border-rule flex items-center justify-between bg-surface-1">
        <div className="flex items-center gap-2">
          <Hash className="w-4 h-4 text-brand" />
          <span className="font-semibold text-xs text-text">{channelName}</span>
          <span className="text-[10px] text-text-muted">Docked Chat</span>
        </div>
        <button
          onClick={onClose}
          title="Close chat drawer (Ctrl+\)"
          className="p-1 rounded text-text-muted hover:text-text hover:bg-surface-2 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Message Timeline */}
      <div
        aria-live="polite"
        className="flex-1 p-3 overflow-y-auto space-y-3 text-xs"
      >
        {messages.map((m) => (
          <div key={m.id} className="space-y-1">
            <div className="flex items-center gap-2">
              <AvatarWithPresence username={m.author} size="sm" status="online" />
              <span className="font-semibold text-text">{m.author}</span>
              <span className="text-[10px] text-text-muted">{m.time}</span>
            </div>

            <div className="pl-9 text-text-secondary leading-relaxed">
              {m.text}

              {/* Code Share Card */}
              {m.codeSnippet && (
                <div className="mt-1.5 p-2 rounded bg-surface-sunken border border-rule space-y-1 font-mono text-[11px]">
                  <div className="flex items-center justify-between text-text">
                    <span className="flex items-center gap-1 font-semibold text-brand">
                      <FileCode className="w-3.5 h-3.5" /> {m.codeSnippet.problemTitle}
                    </span>
                    <span className="badge-pass font-semibold text-[10px]">
                      {m.codeSnippet.runtime}
                    </span>
                  </div>
                  <div className="text-[10px] text-text-muted font-sans">
                    Language: {m.codeSnippet.language} • Verified Solution
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <form onSubmit={handleSend} className="p-3 border-t border-rule bg-surface-1">
        <div className="relative">
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder={`Message #${channelName}...`}
            className="w-full pl-3 pr-9 py-2 rounded bg-surface-sunken border border-rule text-xs text-text placeholder:text-text-muted focus:outline-none focus:border-brand transition-colors"
          />
          <button
            type="submit"
            disabled={!inputVal.trim()}
            className="absolute right-2 top-2 text-brand disabled:text-text-muted disabled:opacity-40 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </aside>
  );
}
