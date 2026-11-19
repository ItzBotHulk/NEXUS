"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Trophy,
  Search,
  RefreshCw,
  AlertCircle,
  Crown,
  Medal,
  Swords,
  Flame,
  Shield,
  Sparkles,
  TrendingUp,
  GraduationCap,
  Users,
  CheckCircle2,
  X,
  ArrowUpRight,
  School,
  ExternalLink,
} from "lucide-react";
import { LoadingState, EmptyState, ErrorState } from "@/components/ui";

interface LeaderboardUser {
  rank: number;
  name: string;
  rankTitle: string;
  rating: number;
  wins: number;
  solved: number;
  xp: string;
  weeklyGain?: string;
  isUser?: boolean;
}

interface CampusInstitution {
  rank: number;
  name: string;
  domain: string;
  badge: string;
  avgRating: number;
  activeMembers: number;
  topCoder: string;
  country: string;
  division: string;
}

type TabType = "GLOBAL" | "COLLEGE" | "FRIENDS" | "WEEKLY";

export default function LeaderboardPage() {
  const [activeTab, setActiveTab] = useState<TabType>("GLOBAL");
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [campuses, setCampuses] = useState<CampusInstitution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [selectedDivision, setSelectedDivision] = useState("ALL");

  // Campus verification modal state
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  const [campusEmail, setCampusEmail] = useState("");
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifyFeedback, setVerifyFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [verifiedCampus, setVerifiedCampus] = useState<string | null>(null);

  const fetchLeaderboard = async () => {
    setLoading(true);
    setError(null);
    try {
      if (activeTab === "COLLEGE") {
        const res = await fetch("/api/leaderboard?type=campus");
        if (!res.ok) throw new Error("Failed to load campus league rankings");
        const data = await res.json();
        setCampuses(data);
      } else {
        const query =
          activeTab === "FRIENDS"
            ? "?type=friends"
            : activeTab === "WEEKLY"
            ? "?type=weekly"
            : "";
        const res = await fetch(`/api/leaderboard${query}`);
        if (!res.ok) throw new Error("Failed to load leaderboard rankings");
        const data = await res.json();
        setUsers(data);
      }
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "An error occurred while loading rankings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, [activeTab]);

  const handleVerifyCampus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!campusEmail.trim()) return;

    setVerifyLoading(true);
    setVerifyFeedback(null);
    try {
      const res = await fetch("/api/leaderboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "VERIFY_CAMPUS",
          email: campusEmail.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to verify academic email.");
      }
      setVerifyFeedback({ type: "success", message: data.message });
      setVerifiedCampus(data.campus);
      setTimeout(() => {
        setIsVerifyModalOpen(false);
        setCampusEmail("");
        setVerifyFeedback(null);
      }, 2500);
    } catch (err: any) {
      setVerifyFeedback({
        type: "error",
        message: err.message || "Failed to verify academic email domain.",
      });
    } finally {
      setVerifyLoading(false);
    }
  };

  // Filtered users for individual tabs
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.rankTitle.toLowerCase().includes(search.toLowerCase());
    const matchesDivision =
      selectedDivision === "ALL" ||
      u.rankTitle.toUpperCase().includes(selectedDivision);
    return matchesSearch && matchesDivision;
  });

  // Filtered campuses for college tab
  const filteredCampuses = campuses.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.domain.toLowerCase().includes(search.toLowerCase()) ||
      c.topCoder.toLowerCase().includes(search.toLowerCase());
    const matchesDivision =
      selectedDivision === "ALL" ||
      c.division.toUpperCase().includes(selectedDivision);
    return matchesSearch && matchesDivision;
  });

  const top3Users = filteredUsers.slice(0, 3);
  const top3Campuses = filteredCampuses.slice(0, 3);

  // Identify logged in user
  const currentUserStanding = users.find((u) => u.isUser);

  const getDivisionBadgeColor = (title: string) => {
    const upper = title.toUpperCase();
    if (upper.includes("DIAMOND") || upper.includes("APEX")) {
      return "bg-[#C084FC]/15 text-[#C084FC] border-[#C084FC]/30";
    }
    if (upper.includes("PLATINUM")) {
      return "bg-[#00C8E5]/15 text-[#00C8E5] border-[#00C8E5]/30";
    }
    if (upper.includes("GOLD")) {
      return "bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30";
    }
    if (upper.includes("SILVER")) {
      return "bg-[#9EABC0]/15 text-[#9EABC0] border-[#9EABC0]/30";
    }
    return "bg-[#CD7F32]/15 text-[#CD7F32] border-[#CD7F32]/30";
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#1E2430]">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#EEF1F5] tracking-tight flex items-center gap-2.5">
            <Trophy className="w-6 h-6 text-[#F59E0B]" /> Arena Rankings & Standings
          </h1>
          <p className="text-xs text-[#9EABC0] mt-1">
            Engineers and collegiate campuses ranked by verified Elo ratings, 1v1 battle records, and algorithm solves.
          </p>
        </div>

        {/* Search & Refresh Controls */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#9EABC0] absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                activeTab === "COLLEGE"
                  ? "Search university or domain..."
                  : "Search developer or rank..."
              }
              className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-[#0A0D12] border border-[#232B3B] text-xs text-white placeholder-[#9EABC0]/60 focus:outline-none focus:border-[#00C8E5] transition-colors"
            />
          </div>

          <button
            onClick={fetchLeaderboard}
            title="Refresh rankings"
            className="p-2 rounded-lg bg-[#181C26] hover:bg-[#202636] border border-[#2B3547] text-[#9EABC0] hover:text-white transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-[#00C8E5]" : ""}`} />
          </button>
        </div>
      </div>

      {/* Main Tabs (Global, College, Friends, Weekly) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E2430] pb-3">
        <div className="flex items-center gap-1.5 bg-[#0A0D12] p-1 rounded-xl border border-[#1E2430]">
          <button
            onClick={() => setActiveTab("GLOBAL")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "GLOBAL"
                ? "bg-[#00C8E5] text-[#0A0D12] shadow-sm"
                : "text-[#9EABC0] hover:text-white"
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Global</span>
          </button>

          <button
            onClick={() => setActiveTab("COLLEGE")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "COLLEGE"
                ? "bg-[#00C8E5] text-[#0A0D12] shadow-sm"
                : "text-[#9EABC0] hover:text-white"
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>College Leagues</span>
          </button>

          <button
            onClick={() => setActiveTab("FRIENDS")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "FRIENDS"
                ? "bg-[#00C8E5] text-[#0A0D12] shadow-sm"
                : "text-[#9EABC0] hover:text-white"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Friends</span>
          </button>

          <button
            onClick={() => setActiveTab("WEEKLY")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === "WEEKLY"
                ? "bg-[#00C8E5] text-[#0A0D12] shadow-sm"
                : "text-[#9EABC0] hover:text-white"
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Weekly Sprint</span>
          </button>
        </div>

        {/* College Verification CTA */}
        {activeTab === "COLLEGE" && (
          <button
            onClick={() => setIsVerifyModalOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 bg-[#181C26] hover:bg-[#202636] border border-[#00C8E5]/40 text-[#00C8E5] text-xs font-semibold rounded-lg transition-colors"
          >
            <School className="w-3.5 h-3.5" />
            <span>{verifiedCampus ? `Verified: ${verifiedCampus}` : "Verify Campus Email (.edu)"}</span>
          </button>
        )}
      </div>

      {/* Division Filters */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        <span className="text-[#9EABC0] font-medium mr-1">Division:</span>
        {["ALL", "DIAMOND", "PLATINUM", "GOLD", "SILVER", "BRONZE"].map((div) => {
          const isActive = selectedDivision === div;
          return (
            <button
              key={div}
              onClick={() => setSelectedDivision(div)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                isActive
                  ? "bg-[#00C8E5] text-[#0A0D12]"
                  : "bg-[#181C26] text-[#9EABC0] hover:text-white border border-[#2B3547]"
              }`}
            >
              {div === "ALL" ? "All Divisions" : div.charAt(0) + div.slice(1).toLowerCase()}
            </button>
          );
        })}
      </div>

      {/* Top 3 Cards for Global / Weekly / Friends */}
      {activeTab !== "COLLEGE" && !loading && top3Users.length >= 3 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          {/* #2 Card */}
          <div className="p-4 rounded-xl bg-[#12161F] border border-[#9EABC0]/30 flex flex-col items-center text-center relative order-2 md:order-1">
            <div className="w-7 h-7 rounded-full bg-[#9EABC0]/20 text-[#9EABC0] font-bold text-xs flex items-center justify-center mb-2">
              #2
            </div>
            <div className="w-12 h-12 rounded-xl bg-[#1E2430] border-2 border-[#9EABC0] flex items-center justify-center font-bold text-base text-white mb-2">
              {top3Users[1].name.slice(0, 2).toUpperCase()}
            </div>
            <div className="font-bold text-sm text-white truncate max-w-full">
              {top3Users[1].name}
            </div>
            <div className="text-xs font-mono text-[#00C8E5] font-semibold mt-0.5">
              {top3Users[1].rating} Elo
            </div>
            <div className="text-[11px] text-[#9EABC0] mt-1.5 font-mono">
              {activeTab === "WEEKLY" && top3Users[1].weeklyGain ? (
                <span className="text-[#10B981] font-semibold">{top3Users[1].weeklyGain}</span>
              ) : (
                `${top3Users[1].wins} Wins • ${top3Users[1].solved} Solved`
              )}
            </div>
          </div>

          {/* #1 Card */}
          <div className="p-5 rounded-xl bg-[#181D28] border-2 border-[#F59E0B]/50 flex flex-col items-center text-center relative order-1 md:order-2 shadow-lg">
            <Crown className="w-6 h-6 text-[#F59E0B] mb-1" />
            <div className="w-7 h-7 rounded-full bg-[#F59E0B]/20 text-[#F59E0B] font-extrabold text-xs flex items-center justify-center mb-2">
              #1
            </div>
            <div className="w-14 h-14 rounded-xl bg-[#252E3E] border-2 border-[#F59E0B] flex items-center justify-center font-bold text-lg text-white mb-2">
              {top3Users[0].name.slice(0, 2).toUpperCase()}
            </div>
            <div className="font-extrabold text-base text-white truncate max-w-full">
              {top3Users[0].name}
            </div>
            <div className="text-sm font-mono text-[#F59E0B] font-bold mt-0.5 flex items-center gap-1">
              <span>{top3Users[0].rating} Elo</span>
              <Sparkles className="w-3 h-3 fill-current" />
            </div>
            <div className="text-xs text-[#C4CFDD] mt-1.5 font-mono">
              {activeTab === "WEEKLY" && top3Users[0].weeklyGain ? (
                <span className="text-[#10B981] font-semibold">{top3Users[0].weeklyGain}</span>
              ) : (
                `${top3Users[0].wins} Battle Wins • ${top3Users[0].solved} Solved`
              )}
            </div>
          </div>

          {/* #3 Card */}
          <div className="p-4 rounded-xl bg-[#12161F] border border-[#CD7F32]/30 flex flex-col items-center text-center relative order-3">
            <div className="w-7 h-7 rounded-full bg-[#CD7F32]/20 text-[#CD7F32] font-bold text-xs flex items-center justify-center mb-2">
              #3
            </div>
            <div className="w-12 h-12 rounded-xl bg-[#1E2430] border-2 border-[#CD7F32] flex items-center justify-center font-bold text-base text-white mb-2">
              {top3Users[2].name.slice(0, 2).toUpperCase()}
            </div>
            <div className="font-bold text-sm text-white truncate max-w-full">
              {top3Users[2].name}
            </div>
            <div className="text-xs font-mono text-[#00C8E5] font-semibold mt-0.5">
              {top3Users[2].rating} Elo
            </div>
            <div className="text-[11px] text-[#9EABC0] mt-1.5 font-mono">
              {activeTab === "WEEKLY" && top3Users[2].weeklyGain ? (
                <span className="text-[#10B981] font-semibold">{top3Users[2].weeklyGain}</span>
              ) : (
                `${top3Users[2].wins} Wins • ${top3Users[2].solved} Solved`
              )}
            </div>
          </div>
        </div>
      )}

      {/* Top 3 Cards for College Tab */}
      {activeTab === "COLLEGE" && !loading && top3Campuses.length >= 3 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          {/* #2 Campus */}
          <div className="p-4 rounded-xl bg-[#12161F] border border-[#9EABC0]/30 flex flex-col items-center text-center relative order-2 md:order-1">
            <div className="w-7 h-7 rounded-full bg-[#9EABC0]/20 text-[#9EABC0] font-bold text-xs flex items-center justify-center mb-2">
              #2
            </div>
            <div className="w-12 h-12 rounded-xl bg-[#1E2430] border-2 border-[#9EABC0] flex items-center justify-center text-xl mb-2">
              {top3Campuses[1].badge}
            </div>
            <div className="font-bold text-sm text-white truncate max-w-full">
              {top3Campuses[1].name}
            </div>
            <div className="text-xs font-mono text-[#00C8E5] font-semibold mt-0.5">
              {top3Campuses[1].avgRating} Avg Elo
            </div>
            <div className="text-[11px] text-[#9EABC0] mt-1.5 font-mono">
              {top3Campuses[1].activeMembers} Members • Top: @{top3Campuses[1].topCoder}
            </div>
          </div>

          {/* #1 Campus */}
          <div className="p-5 rounded-xl bg-[#181D28] border-2 border-[#F59E0B]/50 flex flex-col items-center text-center relative order-1 md:order-2 shadow-lg">
            <Crown className="w-6 h-6 text-[#F59E0B] mb-1" />
            <div className="w-7 h-7 rounded-full bg-[#F59E0B]/20 text-[#F59E0B] font-extrabold text-xs flex items-center justify-center mb-2">
              #1
            </div>
            <div className="w-14 h-14 rounded-xl bg-[#252E3E] border-2 border-[#F59E0B] flex items-center justify-center text-2xl mb-2">
              {top3Campuses[0].badge}
            </div>
            <div className="font-extrabold text-base text-white truncate max-w-full">
              {top3Campuses[0].name}
            </div>
            <div className="text-sm font-mono text-[#F59E0B] font-bold mt-0.5">
              {top3Campuses[0].avgRating} Avg Elo
            </div>
            <div className="text-xs text-[#C4CFDD] mt-1.5 font-mono">
              {top3Campuses[0].activeMembers} Active Coders • Top: @{top3Campuses[0].topCoder}
            </div>
          </div>

          {/* #3 Campus */}
          <div className="p-4 rounded-xl bg-[#12161F] border border-[#CD7F32]/30 flex flex-col items-center text-center relative order-3">
            <div className="w-7 h-7 rounded-full bg-[#CD7F32]/20 text-[#CD7F32] font-bold text-xs flex items-center justify-center mb-2">
              #3
            </div>
            <div className="w-12 h-12 rounded-xl bg-[#1E2430] border-2 border-[#CD7F32] flex items-center justify-center text-xl mb-2">
              {top3Campuses[2].badge}
            </div>
            <div className="font-bold text-sm text-white truncate max-w-full">
              {top3Campuses[2].name}
            </div>
            <div className="text-xs font-mono text-[#00C8E5] font-semibold mt-0.5">
              {top3Campuses[2].avgRating} Avg Elo
            </div>
            <div className="text-[11px] text-[#9EABC0] mt-1.5 font-mono">
              {top3Campuses[2].activeMembers} Members • Top: @{top3Campuses[2].topCoder}
            </div>
          </div>
        </div>
      )}

      {/* Main Table */}
      <div className="bg-[#12161F] border border-[#1E2430] rounded-xl overflow-hidden shadow-xl">
        {loading ? (
          <LoadingState variant="table" count={6} label="Loading arena standings..." />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchLeaderboard} />
        ) : activeTab === "COLLEGE" ? (
          filteredCampuses.length === 0 ? (
            <EmptyState
              icon={GraduationCap}
              title="No campus leagues found"
              description="No collegiate institutions match your search or division filter."
            />
          ) : (
            <div className="divide-y divide-[#1E2430]">
              {filteredCampuses.map((c) => {
                const badgeStyle = getDivisionBadgeColor(c.division);
                return (
                  <div
                    key={c.name}
                    className="p-4 flex items-center justify-between gap-4 hover:bg-[#161C27] transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold font-mono ${
                          c.rank === 1
                            ? "bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/40"
                            : c.rank === 2
                            ? "bg-[#9EABC0]/20 text-white border border-[#9EABC0]/40"
                            : c.rank === 3
                            ? "bg-[#CD7F32]/20 text-[#CD7F32] border border-[#CD7F32]/40"
                            : "text-[#9EABC0]"
                        }`}
                      >
                        {c.rank}
                      </span>

                      <div className="text-2xl">{c.badge}</div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#EEF1F5] truncate">
                            {c.name}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#181C26] border border-[#2B3547] text-[#9EABC0]">
                            {c.domain}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#9EABC0] mt-0.5 font-mono">
                          {c.activeMembers} Active Students • Top Representative: @{c.topCoder}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badgeStyle}`}
                      >
                        {c.division}
                      </span>

                      <div className="text-right">
                        <div className="text-sm font-bold font-mono text-white">
                          {c.avgRating} Elo
                        </div>
                        <div className="text-[10px] text-[#9EABC0] font-mono">Team Average</div>
                      </div>

                      <button
                        onClick={() => setIsVerifyModalOpen(true)}
                        title={`Join ${c.name} League`}
                        className="px-2.5 py-1 text-xs rounded-lg bg-[#181C26] hover:bg-[#00C8E5]/10 border border-[#2B3547] hover:border-[#00C8E5]/40 text-[#9EABC0] hover:text-[#00C8E5] transition-colors flex items-center gap-1"
                      >
                        <span>Join</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : filteredUsers.length === 0 ? (
          <EmptyState
            icon={Trophy}
            title={activeTab === "FRIENDS" ? "No friends added yet" : "No competitors found"}
            description={
              activeTab === "FRIENDS"
                ? "Connect with developers on the Friends page to track your peer rankings."
                : "No competitors match your selected division or search query."
            }
          />
        ) : (
          <div className="divide-y divide-[#1E2430]">
            {filteredUsers.map((u) => {
              const badgeStyle = getDivisionBadgeColor(u.rankTitle);

              return (
                <div
                  key={u.rank}
                  className={`p-4 flex items-center justify-between gap-4 transition-colors ${
                    u.isUser
                      ? "bg-[#00C8E5]/10 border-l-4 border-[#00C8E5]"
                      : "hover:bg-[#161C27]"
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold font-mono ${
                        u.rank === 1
                          ? "bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/40"
                          : u.rank === 2
                          ? "bg-[#9EABC0]/20 text-white border border-[#9EABC0]/40"
                          : u.rank === 3
                          ? "bg-[#CD7F32]/20 text-[#CD7F32] border border-[#CD7F32]/40"
                          : "text-[#9EABC0]"
                      }`}
                    >
                      {u.rank}
                    </span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/u/${u.name}`}
                          className="text-sm font-bold text-[#EEF1F5] hover:text-[#00C8E5] transition-colors truncate"
                        >
                          {u.name}
                        </Link>
                        {u.isUser && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-[#00C8E5] text-[#0A0D12]">
                            YOU
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#9EABC0] mt-0.5 font-mono">
                        {u.wins} Wins • {u.solved} Problems Solved
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badgeStyle}`}
                    >
                      {u.rankTitle}
                    </span>

                    <div className="text-right">
                      <div className="text-sm font-bold font-mono text-white">
                        {u.rating} Elo
                      </div>
                      <div className="text-[10px] text-[#9EABC0] font-mono">
                        {activeTab === "WEEKLY" && u.weeklyGain ? (
                          <span className="text-[#10B981] font-semibold">{u.weeklyGain}</span>
                        ) : (
                          u.xp
                        )}
                      </div>
                    </div>

                    <Link
                      href={`/battle?target=${u.name}`}
                      title={`Instant 1v1 Challenge against ${u.name}`}
                      className="p-2 rounded-lg bg-[#181C26] hover:bg-[#C084FC]/20 border border-[#2B3547] text-[#9EABC0] hover:text-[#C084FC] transition-colors"
                    >
                      <Swords className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Pinned "YOU" Standing Floating Bar */}
      {currentUserStanding && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 w-full max-w-xl px-4 pointer-events-auto">
          <div className="bg-[#12161F]/95 backdrop-blur-md border border-[#00C8E5]/40 p-3 rounded-xl shadow-2xl flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#00C8E5]/20 border border-[#00C8E5] flex items-center justify-center text-xs font-bold font-mono text-[#00C8E5]">
                #{currentUserStanding.rank}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-white flex items-center gap-1.5 truncate">
                  <span>Your Standing</span>
                  <span className="px-1.5 py-0.5 text-[9px] rounded bg-[#00C8E5] text-[#0A0D12] font-extrabold">
                    YOU
                  </span>
                </div>
                <div className="text-[11px] text-[#9EABC0] font-mono mt-0.5">
                  {currentUserStanding.rating} Elo • {currentUserStanding.rankTitle}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/profile"
                className="px-2.5 py-1 text-xs rounded-lg bg-[#181C26] hover:bg-[#202636] border border-[#2B3547] text-[#EEF1F5] font-semibold transition-colors"
              >
                Profile
              </Link>
              <Link
                href="/battle"
                className="px-3 py-1 text-xs rounded-lg bg-[#00C8E5] hover:bg-[#00B4CE] text-[#0A0D12] font-bold transition-colors flex items-center gap-1.5"
              >
                <Swords className="w-3.5 h-3.5" />
                <span>Enter Arena</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* College Email Verification Modal */}
      {isVerifyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#12161F] border border-[#1E2430] rounded-2xl w-full max-w-md p-6 relative shadow-2xl">
            <button
              onClick={() => setIsVerifyModalOpen(false)}
              className="absolute top-4 right-4 text-[#9EABC0] hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5 text-[#00C8E5] mb-2">
              <GraduationCap className="w-6 h-6" />
              <h2 className="text-lg font-bold text-white">Verify Collegiate Email</h2>
            </div>

            <p className="text-xs text-[#9EABC0] mb-5">
              Link your verified university domain (e.g. <span className="font-mono text-white">.edu</span>, <span className="font-mono text-white">.ac.uk</span>, <span className="font-mono text-white">.ac.in</span>) to represent your campus league and earn campus ranking points.
            </p>

            <form onSubmit={handleVerifyCampus} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#EEF1F5] mb-1.5">
                  Academic Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. yourname@stanford.edu"
                  value={campusEmail}
                  onChange={(e) => setCampusEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0A0D12] border border-[#232B3B] text-xs text-white placeholder-[#9EABC0]/50 focus:outline-none focus:border-[#00C8E5]"
                />
              </div>

              {verifyFeedback && (
                <div
                  className={`p-3 rounded-lg text-xs flex items-center gap-2 ${
                    verifyFeedback.type === "success"
                      ? "bg-[#10B981]/10 border border-[#10B981]/30 text-[#10B981]"
                      : "bg-[#F43F5E]/10 border border-[#F43F5E]/30 text-[#F43F5E]"
                  }`}
                >
                  {verifyFeedback.type === "success" ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{verifyFeedback.message}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsVerifyModalOpen(false)}
                  className="px-3.5 py-1.5 text-xs text-[#9EABC0] hover:text-white rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={verifyLoading}
                  className="px-4 py-1.5 text-xs font-bold rounded-lg bg-[#00C8E5] text-[#0A0D12] hover:bg-[#00B4CE] disabled:opacity-50 transition-colors flex items-center gap-1.5"
                >
                  {verifyLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>Verify Domain</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
