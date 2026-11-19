"use client";

import React from "react";
import { LucideIcon, Inbox } from "lucide-react";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
    icon?: LucideIcon;
  };
  className?: string;
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      role="region"
      aria-label={title}
      className={`flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-lg border border-dashed border-[#2C3342] bg-[#15181F]/50 ${className}`}
    >
      <div className="w-12 h-12 rounded-lg bg-[#1B1F28] border border-[#2C3342] flex items-center justify-center text-[#9EABC0] mb-4">
        <Icon className="w-6 h-6 text-[#9EABC0]" aria-hidden="true" />
      </div>
      <h3 className="text-sm font-semibold text-[#EEF1F5] mb-1">{title}</h3>
      <p className="text-xs text-[#9EABC0] max-w-sm mb-5 leading-relaxed">{description}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="btn-brand text-xs font-semibold"
          type="button"
        >
          {action.icon && <action.icon className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />}
          {action.label}
        </button>
      )}
    </div>
  );
}
