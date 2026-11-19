"use client";

import React from "react";
import { ShellUser } from "@/lib/shellMockData";
import { AvatarWithPresence } from "./AvatarWithPresence";

interface MemberRosterProps {
  members: ShellUser[];
}

export function MemberRoster({ members }: MemberRosterProps) {
  const onlineMembers = members.filter((m) => m.status === "online");
  const voiceMembers = members.filter((m) => m.status === "voice");
  const battleMembers = members.filter((m) => m.status === "battle");
  const idleMembers = members.filter((m) => m.status === "idle");
  const offlineMembers = members.filter((m) => m.status === "offline");

  const renderSection = (title: string, list: ShellUser[]) => {
    if (list.length === 0) return null;
    return (
      <div className="space-y-1 mb-4">
        <div className="text-[11px] font-semibold text-text-muted uppercase tracking-wider px-2 flex items-center justify-between">
          <span>{title}</span>
          <span className="tabular-nums font-mono">({list.length})</span>
        </div>
        <div className="space-y-0.5">
          {list.map((member) => (
            <div
              key={member.id}
              className="flex items-center gap-2.5 px-2 py-1.5 rounded-md hover:bg-surface-2 transition-colors cursor-pointer group"
            >
              <AvatarWithPresence
                username={member.username}
                size="sm"
                status={member.status}
                activity={member.activity}
                isSpeaking={member.status === "voice"}
              />
              <div className="truncate">
                <span className="text-xs font-medium text-text block truncate leading-tight group-hover:text-brand transition-colors">
                  {member.username}
                </span>
                {member.activity && (
                  <span className="text-[11px] text-text-muted block truncate">
                    {member.activity}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <aside
      aria-label="Community members roster"
      className="w-56 h-full bg-surface-1 border-l border-rule p-3 overflow-y-auto select-none shrink-0 hidden xl:block"
    >
      {renderSection("In 1v1 Battle", battleMembers)}
      {renderSection("In Voice Channel", voiceMembers)}
      {renderSection("Online Developers", onlineMembers)}
      {renderSection("Away / Idle", idleMembers)}
      {renderSection("Offline", offlineMembers)}
    </aside>
  );
}
