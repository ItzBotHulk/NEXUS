"use client";

import React, { useState, useEffect } from "react";
import { WifiOff, RefreshCw } from "lucide-react";
import { useNexusSocket } from "@/components/providers/SocketProvider";

export function OfflineBanner() {
  const { status, reconnect } = useNexusSocket();
  const [isBrowserOnline, setIsBrowserOnline] = useState(true);

  useEffect(() => {
    setIsBrowserOnline(typeof navigator !== "undefined" ? navigator.onLine : true);

    const handleOnline = () => setIsBrowserOnline(true);
    const handleOffline = () => setIsBrowserOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const isOffline = !isBrowserOnline || status === "offline";
  const isReconnecting = status === "reconnecting" || status === "waking_up";

  if (!isOffline && !isReconnecting) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="w-full bg-[#2D220E] border-b border-[#4C3814] px-4 py-2 flex items-center justify-between gap-3 text-xs text-[#FBBF24] z-50 shrink-0 font-medium"
    >
      <div className="flex items-center gap-2">
        <WifiOff className="w-4 h-4 shrink-0 text-[#FBBF24]" aria-hidden="true" />
        <span>
          {!isBrowserOnline
            ? "You are currently offline. Check your internet connection."
            : status === "waking_up"
            ? "Reconnecting to CodeQuest realtime server (cold start wake-up)..."
            : status === "reconnecting"
            ? "Realtime socket disconnected. Reconnecting..."
            : "Offline mode active. Realtime updates are paused."}
        </span>
      </div>

      <button
        onClick={reconnect}
        type="button"
        className="px-2.5 py-1 rounded bg-[#4C3814] hover:bg-[#5C4518] text-[#FBBF24] font-semibold text-[11px] flex items-center gap-1.5 transition-colors shrink-0"
      >
        <RefreshCw className={`w-3 h-3 ${isReconnecting ? "animate-spin" : ""}`} aria-hidden="true" />
        Reconnect
      </button>
    </div>
  );
}
