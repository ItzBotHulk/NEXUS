import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getDifficultyColor(difficulty: string): { text: string; bg: string; border: string } {
  switch (difficulty.toUpperCase()) {
    case "EASY":
      return { text: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" };
    case "MEDIUM":
      return { text: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20" };
    case "HARD":
      return { text: "text-rose-400", bg: "bg-rose-500/10", border: "border-rose-500/20" };
    default:
      return { text: "text-slate-400", bg: "bg-slate-500/10", border: "border-slate-500/20" };
  }
}

export function getRankBadgeColor(rank: string): { badge: string; border: string } {
  switch (rank) {
    case "CODEQUEST_ELITE":
    case "NEXUS_ELITE":
      return { badge: "from-amber-400 via-rose-500 to-purple-600 text-white", border: "border-amber-400/50" };
    case "GRANDMASTER":
      return { badge: "from-rose-500 to-purple-600 text-white", border: "border-rose-500/50" };
    case "MASTER":
      return { badge: "from-purple-600 to-indigo-600 text-white", border: "border-purple-500/50" };
    case "DIAMOND":
      return { badge: "from-cyan-400 to-blue-600 text-white", border: "border-cyan-400/50" };
    case "PLATINUM":
      return { badge: "from-teal-400 to-emerald-600 text-white", border: "border-teal-400/50" };
    case "GOLD":
      return { badge: "from-yellow-400 to-amber-600 text-black", border: "border-yellow-400/50" };
    case "SILVER":
      return { badge: "from-slate-300 to-slate-500 text-black", border: "border-slate-300/50" };
    default:
      return { badge: "from-amber-700 to-amber-900 text-white", border: "border-amber-700/50" };
  }
}
