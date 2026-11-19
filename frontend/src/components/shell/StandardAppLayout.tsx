"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { AppTopBar } from "./AppTopBar";
import { AppLeftSidebar } from "./AppLeftSidebar";
import { AppChatDrawer } from "./AppChatDrawer";
import { MobileTabBar } from "./MobileTabBar";

interface StandardAppLayoutProps {
  children: React.ReactNode;
}

export function StandardAppLayout({ children }: StandardAppLayoutProps) {
  const pathname = usePathname();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isChatDrawerOpen, setIsChatDrawerOpen] = useState(false);

  // Check if view is Problem Studio or Battle (hides mobile bottom bar and auto-collapses left nav)
  const isStudioMode = pathname.startsWith("/problems/") && pathname !== "/problems";
  const isBattleMode = pathname === "/battle" || pathname.startsWith("/battle/");

  return (
    <div className="flex h-screen w-full max-w-full overflow-hidden bg-[#0A0D12] text-[#EEF1F5] font-sans">
      {/* 1. Left Nav Sidebar (Desktop: single left sidebar, NO server rail, NO channels) */}
      <div className="hidden md:flex h-full">
        <AppLeftSidebar isStudioMode={isStudioMode} isBattleMode={isBattleMode} />
      </div>

      {/* Mobile Sidebar Drawer Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden bg-black/80 backdrop-blur-sm">
          <div className="w-64 h-full bg-[#0E131F]">
            <AppLeftSidebar isStudioMode={false} isBattleMode={false} />
          </div>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex-1 p-4 text-[#9EABC0] hover:text-white"
            aria-label="Close menu"
          >
            ✕
          </button>
        </div>
      )}

      {/* 2. Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar with Page Context, Search, Chips, Bell, Avatar */}
        <AppTopBar
          onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          onToggleChatDrawer={() => setIsChatDrawerOpen(!isChatDrawerOpen)}
          isChatDrawerOpen={isChatDrawerOpen}
        />

        {/* Content Body */}
        <main className="flex-1 overflow-y-auto min-w-0 bg-[#0A0D14]">
          {children}
        </main>

        {/* Mobile Bottom Tab Bar (Hidden in Problem Studio and Battle) */}
        {!isStudioMode && !isBattleMode && (
          <div className="md:hidden shrink-0 border-t border-[#1E2638] bg-[#0E131F]">
            <MobileTabBar />
          </div>
        )}
      </div>

      {/* 3. Optional Sliding Chat Drawer */}
      <AppChatDrawer
        isOpen={isChatDrawerOpen}
        onClose={() => setIsChatDrawerOpen(false)}
      />
    </div>
  );
}
