"use client";

import React, { useState } from "react";
import { Users, Search, X } from "lucide-react";
import { MemberRow, CommunityMemberItem, MemberStatusType } from "./MemberRow";

interface MembersPanelProps {
  members: CommunityMemberItem[];
  isOpen: boolean;
  onClose?: () => void;
  onMemberClick?: (member: CommunityMemberItem) => void;
}

export function MembersPanel({
  members,
  isOpen,
  onClose,
  onMemberClick,
}: MembersPanelProps) {
  const [search, setSearch] = useState("");

  if (!isOpen) return null;

  const filtered = members.filter((m) =>
    (m.user?.username || "").toLowerCase().includes(search.toLowerCase())
  );

  // Group members strictly by status
  const inVoice = filtered.filter((m) => m.status === "in-voice");
  const inBattle = filtered.filter((m) => m.status === "in-battle");
  const online = filtered.filter((m) => m.status === "online");
  const away = filtered.filter((m) => m.status === "away");
  const offline = filtered.filter((m) => m.status === "offline");

  const renderSection = (title: string, list: CommunityMemberItem[], countColor: string) => {
    if (list.length === 0) return null;
    return (
      <div className="mb-4">
        <div className="flex items-center justify-between px-2.5 mb-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          <span>{title}</span>
          <span className={`font-mono text-[10px] ${countColor}`}>{list.length}</span>
        </div>
        <div className="space-y-0.5">
          {list.map((member) => (
            <MemberRow key={member.id} member={member} onClick={onMemberClick} />
          ))}
        </div>
      </div>
    );
  };

  return (
    <aside className="w-60 flex-shrink-0 bg-[#0E131F] border-l border-[#1E2638] flex flex-col h-full select-none">
      {/* Header */}
      <div className="h-12 px-3 flex items-center justify-between border-b border-[#1E2638]">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-slate-400" />
          <h2 className="text-xs font-semibold text-slate-200">
            Members ({members.length})
          </h2>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#1A2232] md:hidden"
            title="Close members"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Member Search */}
      <div className="p-2 border-b border-[#1E2638]">
        <div className="relative">
          <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search members..."
            className="w-full bg-[#121722] border border-[#1E2638] rounded-md pl-8 pr-2.5 py-1 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/60"
          />
        </div>
      </div>

      {/* Member Groups List */}
      <div className="flex-1 overflow-y-auto p-2 scroll-smooth">
        {renderSection("In Voice", inVoice, "text-cyan-400")}
        {renderSection("In Battle", inBattle, "text-fuchsia-400")}
        {renderSection("Online", online, "text-emerald-400")}
        {renderSection("Away", away, "text-amber-400")}
        {renderSection("Offline", offline, "text-slate-500")}

        {filtered.length === 0 && (
          <div className="p-4 text-center text-xs text-slate-500">
            No members found.
          </div>
        )}
      </div>
    </aside>
  );
}
