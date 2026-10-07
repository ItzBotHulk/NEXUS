"use client";

import { useState } from "react";
import { Hash, Volume2, Users, Send, MessageSquare, Plus, Mic, Shield } from "lucide-react";

const communities = [
  { id: "nexus-main", name: "NEXUS Official", members: 4250, channels: ["general", "announcements", "coding-help"] },
  { id: "algorithms", name: "Algorithms Guild", members: 1890, channels: ["dp-masters", "graph-theory", "leetcode-daily"] },
  { id: "interview-prep", name: "FAANG Interview Prep", members: 3120, channels: ["mock-interviews", "system-design", "resume-review"] },
];

export default function CommunitiesPage() {
  const [activeCommunity, setActiveCommunity] = useState("nexus-main");
  const [activeChannel, setActiveChannel] = useState("general");
  const [messages, setMessages] = useState([
    { user: "alex_coder", time: "10:14 AM", text: "Hey everyone! Who is down for a 1v1 Two Sum battle arena?" },
    { user: "dev_master_99", time: "10:16 AM", text: "I'm in! Let's set timer to 15 mins on Hard algorithms." },
    { user: "algo_queen", time: "10:18 AM", text: "Just submitted my solution in 14ms using HashMaps! 🚀" },
  ]);
  const [inputMsg, setInputMsg] = useState("");

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;
    setMessages([
      ...messages,
      { user: "alex_coder", time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), text: inputMsg },
    ]);
    setInputMsg("");
  };

  const currentComm = communities.find((c) => c.id === activeCommunity) || communities[0];

  return (
    <div className="h-[calc(100vh-6.5rem)] flex flex-col space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-surface-border">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <Users className="w-7 h-7 text-nexus-cyan" /> Developer Communities & Channels
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Discord-inspired text channels, algorithm discussion groups, and voice hubs.
          </p>
        </div>

        <button className="px-4 py-2 rounded-xl bg-gradient-to-r from-nexus-purple to-nexus-blue text-xs font-bold text-white shadow-glow-purple flex items-center gap-1.5">
          <Plus className="w-4 h-4" /> Create Server
        </button>
      </div>

      {/* Main 3-Column Discord Layout */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-0 overflow-hidden">
        {/* Left Server List (3 Cols) */}
        <div className="lg:col-span-3 glass-card rounded-2xl border border-surface-border p-4 space-y-4 overflow-y-auto">
          <div className="text-xs font-bold uppercase text-slate-400 tracking-wider">Your Communities</div>
          <div className="space-y-2">
            {communities.map((comm) => (
              <button
                key={comm.id}
                onClick={() => setActiveCommunity(comm.id)}
                className={`w-full p-3 rounded-xl text-left border transition-all ${
                  activeCommunity === comm.id
                    ? "bg-nexus-purple/20 border-nexus-purple text-white shadow-glow-purple"
                    : "bg-background/50 border-surface-border text-slate-300 hover:bg-surface-hover"
                }`}
              >
                <div className="text-xs font-bold text-white">{comm.name}</div>
                <div className="text-[10px] text-slate-400">{comm.members.toLocaleString()} Members</div>
              </button>
            ))}
          </div>
        </div>

        {/* Center Channels & Chat (6 Cols) */}
        <div className="lg:col-span-6 glass-card rounded-2xl border border-surface-border flex flex-col min-h-0 overflow-hidden">
          {/* Channel Bar */}
          <div className="px-6 py-3 border-b border-surface-border bg-surface/90 flex items-center justify-between font-mono text-xs font-bold text-white">
            <span className="flex items-center gap-2">
              <Hash className="w-4 h-4 text-nexus-purpleGlow" /> {activeChannel}
            </span>
            <span className="text-[11px] text-slate-400 font-sans">{currentComm.name}</span>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4">
            {messages.map((m, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-nexus-purple to-nexus-blue flex items-center justify-center font-bold text-xs text-white shrink-0">
                  {m.user[0].toUpperCase()}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{m.user}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{m.time}</span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">{m.text}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Message Input Bar */}
          <form onSubmit={handleSendMessage} className="p-4 border-t border-surface-border bg-surface/50 flex items-center gap-3">
            <input
              type="text"
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              placeholder={`Message #${activeChannel}...`}
              className="flex-1 px-4 py-2.5 rounded-xl bg-background/80 border border-surface-border text-xs text-white focus:outline-none focus:border-nexus-purple"
            />
            <button
              type="submit"
              className="p-2.5 rounded-xl bg-nexus-purple hover:bg-nexus-purpleGlow text-white transition-all shadow-glow-purple"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Right Voice Channels & Members (3 Cols) */}
        <div className="lg:col-span-3 glass-card rounded-2xl border border-surface-border p-4 space-y-6 overflow-y-auto">
          <div>
            <div className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-3">Text Channels</div>
            <div className="space-y-1 text-xs">
              {currentComm.channels.map((ch) => (
                <button
                  key={ch}
                  onClick={() => setActiveChannel(ch)}
                  className={`w-full px-3 py-2 rounded-xl text-left font-mono flex items-center gap-2 transition-all ${
                    activeChannel === ch
                      ? "bg-nexus-purple/20 text-nexus-purpleGlow font-bold"
                      : "text-slate-400 hover:text-white hover:bg-surface-hover"
                  }`}
                >
                  <Hash className="w-3.5 h-3.5" /> #{ch}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-3">Voice Rooms</div>
            <div className="space-y-2">
              <div className="p-3 rounded-xl bg-background/60 border border-surface-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-emerald-400 animate-pulse" />
                  <span className="text-xs font-bold text-white">🔊 Arena Voice #1</span>
                </div>
                <span className="text-[10px] text-emerald-400 font-mono">2 Users</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
