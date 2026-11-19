"use client";

import React, { useState, useEffect, useRef } from "react";
import { X, Send, MessageSquare, Hash, ExternalLink, Loader2 } from "lucide-react";
import { getSocket } from "@/lib/socket";
import { useSession } from "next-auth/react";
import Link from "next/link";

interface AppChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AppChatDrawer({ isOpen, onClose }: AppChatDrawerProps) {
  const { data: session } = useSession();
  const currentUsername = session?.user?.name || (session?.user as any)?.username || "developer";
  const currentUserId = (session?.user as any)?.id || "user-current";

  const [channels, setChannels] = useState<Array<{ id: string; name: string }>>([
    { id: "general", name: "general" },
    { id: "announcements", name: "announcements" },
  ]);
  const [activeChannelName, setActiveChannelName] = useState("general");
  const [messages, setMessages] = useState<Array<{ id: string; user: string; text: string; time: string }>>([
    {
      id: "1",
      user: "alex_coder",
      text: "Working through the Two Sum practice problem right now!",
      time: "10:30 AM",
    },
    {
      id: "2",
      user: "mark_apex",
      text: "Use a hash map for O(n) one-pass lookup.",
      time: "10:32 AM",
    },
  ]);
  const [inputMsg, setInputMsg] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
      if (e.ctrlKey && e.key === "\\") {
        e.preventDefault();
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;

    const newMsg = {
      id: `m-${Date.now()}`,
      user: currentUsername,
      text: inputMsg.trim(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputMsg("");

    setTimeout(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
    }, 50);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-80 sm:w-96 bg-[#0E131F] border-l border-[#1E2638] shadow-2xl flex flex-col select-none animate-in slide-in-from-right duration-200">
      {/* Header */}
      <div className="h-14 px-4 border-b border-[#1E2638] flex items-center justify-between shrink-0 bg-[#12161F]">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-bold text-white">Community Chat Drawer</h3>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/communities"
            onClick={onClose}
            title="Open full communities workspace"
            className="p-1 rounded text-slate-400 hover:text-cyan-400 hover:bg-[#181C26] transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#181C26] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Channel Selector Pills */}
      <div className="px-3 py-2 border-b border-[#1E2638] flex items-center gap-1.5 overflow-x-auto bg-[#0A0D14]">
        {channels.map((ch) => (
          <button
            key={ch.id}
            type="button"
            onClick={() => setActiveChannelName(ch.name)}
            className={`px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1 transition-colors ${
              activeChannelName === ch.name
                ? "bg-cyan-950/60 border border-cyan-500 text-cyan-300 font-semibold"
                : "bg-[#141A26] border border-[#1E2638] text-slate-400 hover:text-white"
            }`}
          >
            <Hash className="w-3 h-3 text-cyan-400" />
            <span>{ch.name}</span>
          </button>
        ))}
      </div>

      {/* Messages Feed */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-3 font-sans">
        {messages.map((m) => (
          <div key={m.id} className="text-xs space-y-0.5">
            <div className="flex items-baseline gap-2">
              <span className="font-semibold text-white">{m.user}</span>
              <span className="text-[10px] font-mono text-slate-500">{m.time}</span>
            </div>
            <p className="text-slate-300 leading-relaxed break-words">{m.text}</p>
          </div>
        ))}
      </div>

      {/* Quick Composer */}
      <form onSubmit={handleSend} className="p-3 border-t border-[#1E2638] bg-[#12161F]">
        <div className="flex items-center gap-1.5 bg-[#0A0D14] border border-[#1E2638] rounded-lg px-2.5 py-1.5 focus-within:border-cyan-500/70">
          <input
            type="text"
            value={inputMsg}
            onChange={(e) => setInputMsg(e.target.value)}
            placeholder={`Message #${activeChannelName}...`}
            className="flex-1 bg-transparent text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none font-sans"
          />
          <button
            type="submit"
            disabled={!inputMsg.trim()}
            className="p-1 rounded text-cyan-400 hover:text-cyan-300 disabled:opacity-40 transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </div>
  );
}
