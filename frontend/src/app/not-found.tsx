import Link from "next/link";
import { Terminal, Home, Code2, Swords, Trophy, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0A0D12] text-[#EEF1F5] flex flex-col items-center justify-center p-6 select-none">
      <div className="max-w-md w-full p-8 rounded-2xl border border-[#1E2430] bg-[#12161F] text-center space-y-6 shadow-2xl relative overflow-hidden">
        {/* Top Accent Line */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#00C8E5] to-transparent opacity-60" />

        {/* Icon & Status */}
        <div className="w-14 h-14 rounded-xl bg-[#00C8E5]/10 border border-[#00C8E5]/30 flex items-center justify-center mx-auto text-[#00C8E5]">
          <Terminal className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <span className="text-[11px] font-mono font-semibold tracking-wider text-[#00C8E5] px-2.5 py-1 rounded bg-[#00C8E5]/10 border border-[#00C8E5]/20">
            HTTP 404 // ROUTE_NOT_FOUND
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#EEF1F5] tracking-tight">
            Page Not Located
          </h1>
          <p className="text-xs text-[#9EABC0] leading-relaxed max-w-sm mx-auto">
            The requested workspace endpoint does not exist or has been relocated in the arena router.
          </p>
        </div>

        {/* Quick Navigational Grid */}
        <div className="grid grid-cols-2 gap-2.5 pt-2">
          <Link
            href="/dashboard"
            className="p-3 rounded-xl bg-[#181C26] hover:bg-[#202636] border border-[#2B3547] text-[#EEF1F5] text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Home className="w-3.5 h-3.5 text-[#00C8E5]" />
            <span>Dashboard</span>
          </Link>

          <Link
            href="/problems"
            className="p-3 rounded-xl bg-[#181C26] hover:bg-[#202636] border border-[#2B3547] text-[#EEF1F5] text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Code2 className="w-3.5 h-3.5 text-[#10B981]" />
            <span>Problem Studio</span>
          </Link>

          <Link
            href="/battle"
            className="p-3 rounded-xl bg-[#181C26] hover:bg-[#202636] border border-[#2B3547] text-[#EEF1F5] text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Swords className="w-3.5 h-3.5 text-[#C084FC]" />
            <span>1v1 Arena</span>
          </Link>

          <Link
            href="/leaderboard"
            className="p-3 rounded-xl bg-[#181C26] hover:bg-[#202636] border border-[#2B3547] text-[#EEF1F5] text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Trophy className="w-3.5 h-3.5 text-[#F59E0B]" />
            <span>Leaderboard</span>
          </Link>
        </div>

        <div className="pt-2 border-t border-[#1E2430]">
          <Link
            href="/"
            className="text-xs text-[#9EABC0] hover:text-[#00C8E5] transition-colors flex items-center justify-center gap-1.5"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Return to Landing Page</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
