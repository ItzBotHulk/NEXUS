"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageSquare, Code2, Swords, Users, User } from "lucide-react";

export function MobileTabBar() {
  const pathname = usePathname();

  // Rule: Hide mobile tab bar inside Problem Studio and 1v1 Battle arena
  const isStudio = pathname.startsWith("/problems/") && pathname !== "/problems";
  const isBattle = pathname === "/battle" || pathname.startsWith("/battle/");

  if (isStudio || isBattle) {
    return null;
  }

  const tabs = [
    { label: "Chat", href: "/communities", icon: MessageSquare },
    { label: "Problems", href: "/problems", icon: Code2 },
    { label: "Battle", href: "/battle", icon: Swords },
    { label: "Friends", href: "/friends", icon: Users },
    { label: "Profile", href: "/profile", icon: User },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="w-full h-14 bg-surface-1/95 backdrop-blur-md flex items-center justify-around px-2 select-none"
    >
      {tabs.map((tab) => {
        const isActive =
          pathname === tab.href ||
          (tab.href !== "/" && tab.href !== "/problems" && pathname.startsWith(tab.href));

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`flex flex-col items-center justify-center min-w-[48px] min-h-[44px] px-2 rounded-md transition-colors ${
              isActive ? "text-brand" : "text-text-muted hover:text-text"
            }`}
          >
            <tab.icon className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] font-medium leading-none">{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
