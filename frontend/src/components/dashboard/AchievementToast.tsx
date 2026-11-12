"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { getSocket } from "@/lib/socket";
import { Award, Sparkles, X } from "lucide-react";

interface UnlockedAchievementData {
  achievement: {
    code: string;
    name: string;
    description: string;
    icon: string;
    xpReward: number;
  };
  message: string;
}

export function AchievementToast() {
  const { data: session } = useSession();
  const userId = (session?.user as { id?: string })?.id;
  const [activeToast, setActiveToast] = useState<UnlockedAchievementData | null>(null);

  useEffect(() => {
    if (!userId) return;

    const socket = getSocket();
    const eventName = `achievement:unlocked:${userId}`;

    const handleUnlock = (data: UnlockedAchievementData) => {
      setActiveToast(data);
      // Auto-dismiss after 6 seconds
      setTimeout(() => {
        setActiveToast(null);
      }, 6000);
    };

    socket.on(eventName, handleUnlock);

    return () => {
      socket.off(eventName, handleUnlock);
    };
  }, [userId]);

  if (!activeToast) return null;

  const ach = activeToast.achievement;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 fade-in duration-300">
      <div className="glass-card p-4 rounded-2xl border-2 border-amber-500/60 shadow-glow-amber bg-[#0F131D] max-w-sm flex items-start gap-3 relative">
        <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-2xl shrink-0">
          {ach.icon || "🏆"}
        </div>

        <div className="flex-1 min-w-0 pr-4">
          <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider">
            <Sparkles className="w-3 h-3 text-amber-400" /> Achievement Unlocked!
          </div>
          <div className="text-sm font-extrabold text-white truncate mt-0.5">{ach.name}</div>
          <div className="text-xs text-slate-300 mt-0.5 leading-snug">{ach.description}</div>
          <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-nexus-purple/20 border border-nexus-purple/40 text-[10px] font-mono font-bold text-nexus-purpleGlow">
            +{ach.xpReward} XP Reward
          </div>
        </div>

        <button
          onClick={() => setActiveToast(null)}
          className="text-slate-400 hover:text-white transition-colors absolute top-3 right-3"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
