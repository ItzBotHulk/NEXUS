"use client";

import React from "react";
import { MicOff, RefreshCw, AlertCircle } from "lucide-react";

interface MicPermissionNoticeProps {
  onRetry: () => void;
  retrying?: boolean;
}

export function MicPermissionNotice({ onRetry, retrying = false }: MicPermissionNoticeProps) {
  return (
    <div
      role="alert"
      className="p-3 bg-[#1A1517] border border-[#EF4444]/30 rounded-md text-xs space-y-2"
    >
      <div className="flex items-start gap-2">
        <MicOff className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-[#EEF1F5] leading-tight">
            Microphone access is blocked
          </p>
          <p className="text-[11px] text-[#9EABC0] leading-relaxed">
            Click the lock or camera icon in your browser address bar and select <strong>Allow</strong> for microphone.
          </p>
        </div>
      </div>

      <button
        onClick={onRetry}
        disabled={retrying}
        className="w-full py-1.5 px-3 rounded-md text-xs font-semibold bg-[#EF4444]/15 hover:bg-[#EF4444]/25 text-[#EF4444] border border-[#EF4444]/30 flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
      >
        <RefreshCw className={`w-3.5 h-3.5 ${retrying ? "animate-spin" : ""}`} />
        <span>{retrying ? "Checking permissions..." : "Try again"}</span>
      </button>
    </div>
  );
}
