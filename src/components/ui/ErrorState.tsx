"use client";

import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
  className = "",
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      aria-live="assertive"
      className={`p-6 rounded-lg border border-[#4F2428] bg-[#2E1719]/40 text-center flex flex-col items-center justify-center ${className}`}
    >
      <div className="w-10 h-10 rounded-lg bg-[#2E1719] border border-[#4F2428] flex items-center justify-center text-[#F87171] mb-3">
        <AlertCircle className="w-5 h-5 text-[#F87171]" aria-hidden="true" />
      </div>
      <h3 className="text-sm font-semibold text-[#EEF1F5] mb-1">{title}</h3>
      <p className="text-xs text-[#C4CFDD] max-w-sm mb-4 leading-relaxed">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          type="button"
          className="btn-secondary text-xs font-medium"
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
          Try Again
        </button>
      )}
    </div>
  );
}
