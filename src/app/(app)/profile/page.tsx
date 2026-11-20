"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Trophy,
  Swords,
  Flame,
  CheckCircle2,
  Calendar,
  Globe,
  Share2,
  Copy,
  ExternalLink,
  Code2,
  Zap,
  Shield,
  Download,
  Github,
  Linkedin,
  GraduationCap,
  Eye,
  Settings,
  Lock,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { UserAvatar } from "@/components/common/UserAvatar";
import { getTierForRating } from "@/config/businessRules";

interface ProfileData {
  user: {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string | null;
    avatarVersion: number;
    bio: string;
    college: string | null;
    gradYear: number | null;
    githubUrl: string | null;
    linkedinUrl: string | null;
    portfolioUrl: string | null;
    isPublic: boolean;
    getScouted: boolean;
  };
  stats: {
    rating: number;
    tier: string;
    xp: number;
    currentStreak: number;
    longestStreak: number;
    easySolved: number;
    mediumSolved: number;
    hardSolved: number;
    totalSolved: number;
    battlesPlayed: number;
    battlesWon: number;
    winRate: number;
  };
  solvedProblems: Array<{
    id: string;
    title: string;
    slug: string;
    difficulty: "EASY" | "MEDIUM" | "HARD";
    category: string;
    solvedAt: string;
  }>;
  battleHistory: Array<{
    id: string;
    battleId: string;
    problem: { title: string; difficulty: string; slug: string };
    score: number;
    hasWon: boolean;
    ratingDelta: number;
    createdAt: string;
    opponent: { username: string; displayName: string; avatarUrl: string | null } | null;
  }>;
  heatmap: Record<string, number>;
}

export default function UserProfilePage() {
  const { data: session } = useSession();
  const [data, setData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "solved" | "duels" | "contests">("overview");
  const [difficultyFilter, setDifficultyFilter] = useState<"ALL" | "EASY" | "MEDIUM" | "HARD">("ALL");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        // Fetch full profile from backend
        const username = session?.user?.name?.split(" ")[0] || "alex_coder";
        const res = await fetch(`http://localhost:5001/api/user/public/${encodeURIComponent(username)}`, {
          headers: { "x-user-email": session?.user?.email || "alex@nexus.dev" },
        });
        if (res.ok) {
          const json = await res.json();
          setData(json);
        }
      } catch (err) {
        console.error("Failed to load profile:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [session]);

  const copyShareLink = () => {
    const username = data?.user?.username || session?.user?.name || "alex";
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    navigator.clipboard.writeText(`${origin}/u/${encodeURIComponent(username)}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto py-8 px-4 animate-pulse space-y-6">
        <div className="h-40 bg-slate-800/40 rounded-lg" />
        <div className="h-96 bg-slate-800/40 rounded-lg" />
      </div>
    );
  }

  const u = data?.user;
  const stats = data?.stats;
  const tierConfig = getTierForRating(stats?.rating || 1200);

  const filteredProblems = (data?.solvedProblems || []).filter((p) => {
    if (difficultyFilter === "ALL") return true;
    return p.difficulty === difficultyFilter;
  });

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 sm:px-6 space-y-6">
      {/* Header Profile Card */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <UserAvatar
              user={u}
              size="2xl"
              shape="rounded"
              className="border-2 border-slate-700 shadow-md"
            />
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-white tracking-tight">
                  {u?.displayName || u?.username || "CodeQuest Competitor"}
                </h1>
                <span className="text-sm font-mono text-slate-400">@{u?.username}</span>
                <span className="px-2 py-0.5 rounded text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                  {stats?.tier || "BRONZE"}
                </span>
              </div>

              <p className="text-sm text-slate-300 max-w-xl">
                {u?.bio || "Competitive Coder on CodeQuest."}
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1">
                {u?.college && (
                  <span className="flex items-center gap-1.5 text-slate-300">
                    <GraduationCap className="w-4 h-4 text-cyan-400" />
                    <span>
                      {u.college} {u.gradYear ? `'${String(u.gradYear).slice(-2)}` : ""}
                    </span>
                  </span>
                )}
                {u?.githubUrl && (
                  <a
                    href={u.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 hover:text-white transition-colors"
                  >
                    <Github className="w-3.5 h-3.5 text-slate-400" />
                    <span>GitHub</span>
                  </a>
                )}
                {u?.linkedinUrl && (
                  <a
                    href={u.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 hover:text-white transition-colors"
                  >
                    <Linkedin className="w-3.5 h-3.5 text-slate-400" />
                    <span>LinkedIn</span>
                  </a>
                )}
                <span className="flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{u?.isPublic ? "Public profile" : "Private profile"}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
            <button
              onClick={copyShareLink}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copied ? "Copied link!" : "Share profile"}</span>
            </button>
            <Link
              href="/settings"
              className="px-4 py-1.5 rounded-lg text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors flex items-center gap-1.5"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Edit profile</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-slate-800 flex gap-4">
        {[
          { id: "overview", label: "Overview", icon: Trophy },
          { id: "solved", label: `Solved problems (${stats?.totalSolved || 0})`, icon: Code2 },
          { id: "duels", label: `Duel history (${stats?.battlesPlayed || 0})`, icon: Swords },
          { id: "contests", label: "Contests", icon: Zap },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`pb-3 px-1 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors ${
                isActive
                  ? "border-cyan-400 text-cyan-400"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Key Metric Highlights */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-4">
              <div className="text-xs font-mono uppercase text-slate-400">Competitive Rating</div>
              <div className="text-2xl font-bold font-mono text-cyan-400 mt-1">{stats?.rating || 1200}</div>
              <div className="text-[11px] text-slate-400 mt-1">Top {tierConfig.percentile} percentile</div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-4">
              <div className="text-xs font-mono uppercase text-slate-400">Current Streak</div>
              <div className="text-2xl font-bold font-mono text-amber-400 mt-1 flex items-center gap-1.5">
                <Flame className="w-5 h-5 text-amber-400" />
                <span>{stats?.currentStreak || 0}d</span>
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Longest: {stats?.longestStreak || 0}d</div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-4">
              <div className="text-xs font-mono uppercase text-slate-400">1v1 Win Rate</div>
              <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">{stats?.winRate || 0}%</div>
              <div className="text-[11px] text-slate-400 mt-1">{stats?.battlesWon || 0} wins / {stats?.battlesPlayed || 0} battles</div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-4">
              <div className="text-xs font-mono uppercase text-slate-400">Total Solves</div>
              <div className="text-2xl font-bold font-mono text-white mt-1">{stats?.totalSolved || 0}</div>
              <div className="text-[11px] text-slate-400 mt-1">
                E: {stats?.easySolved || 0} • M: {stats?.mediumSolved || 0} • H: {stats?.hardSolved || 0}
              </div>
            </div>
          </div>

          {/* GitHub-style Activity Heatmap */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Daily activity log (365 days)</h3>
              <span className="text-xs text-slate-400 font-mono">
                {Object.values(data?.heatmap || {}).reduce((a, b) => a + b, 0)} total actions
              </span>
            </div>

            {/* Heatmap Grid Simulation */}
            <div className="overflow-x-auto pb-2">
              <div className="inline-grid grid-rows-7 grid-flow-col gap-1">
                {Array.from({ length: 52 * 7 }).map((_, i) => {
                  const d = new Date();
                  d.setDate(d.getDate() - (52 * 7 - i));
                  const key = d.toISOString().split("T")[0];
                  const count = (data?.heatmap || {})[key] || 0;

                  let bg = "bg-slate-800/40";
                  if (count === 1) bg = "bg-cyan-950 border border-cyan-800";
                  if (count >= 2 && count < 4) bg = "bg-cyan-700";
                  if (count >= 4) bg = "bg-cyan-400";

                  return (
                    <div
                      key={i}
                      title={`${key}: ${count} actions`}
                      className={`w-3 h-3 rounded-[2px] ${bg} transition-colors`}
                    />
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-1.5 text-[11px] text-slate-400 pt-1">
              <span>Less</span>
              <span className="w-2.5 h-2.5 rounded-[2px] bg-slate-800/40 inline-block" />
              <span className="w-2.5 h-2.5 rounded-[2px] bg-cyan-950 inline-block" />
              <span className="w-2.5 h-2.5 rounded-[2px] bg-cyan-700 inline-block" />
              <span className="w-2.5 h-2.5 rounded-[2px] bg-cyan-400 inline-block" />
              <span>More</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SOLVED PROBLEMS */}
      {activeTab === "solved" && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            {(["ALL", "EASY", "MEDIUM", "HARD"] as const).map((diff) => (
              <button
                key={diff}
                onClick={() => setDifficultyFilter(diff)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                  difficultyFilter === diff
                    ? "bg-cyan-400 text-slate-950"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {diff}
              </button>
            ))}
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-lg overflow-hidden divide-y divide-slate-800/60">
            {filteredProblems.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm">
                No solved problems under this filter.
              </div>
            ) : (
              filteredProblems.map((prob) => (
                <div key={prob.id} className="p-4 flex items-center justify-between hover:bg-slate-800/20 transition-colors">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div>
                      <Link
                        href={`/problems/${prob.slug}`}
                        className="text-sm font-semibold text-white hover:text-cyan-400 transition-colors"
                      >
                        {prob.title}
                      </Link>
                      <div className="text-xs text-slate-400 mt-0.5">{prob.category}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span
                      className={`text-xs font-semibold ${
                        prob.difficulty === "EASY"
                          ? "text-emerald-400"
                          : prob.difficulty === "MEDIUM"
                          ? "text-amber-400"
                          : "text-red-400"
                      }`}
                    >
                      {prob.difficulty}
                    </span>
                    <span className="text-xs text-slate-500 font-mono">
                      {new Date(prob.solvedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: DUEL HISTORY */}
      {activeTab === "duels" && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-lg overflow-hidden divide-y divide-slate-800/60">
          {(data?.battleHistory || []).length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-sm">
              No battle duels recorded yet. Jump into 1v1 matchmaking to play!
            </div>
          ) : (
            data?.battleHistory.map((b) => (
              <div key={b.id} className="p-4 flex items-center justify-between hover:bg-slate-800/20 transition-colors">
                <div className="flex items-center gap-3">
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-bold font-mono ${
                      b.hasWon
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : "bg-red-500/10 text-red-400 border border-red-500/20"
                    }`}
                  >
                    {b.hasWon ? "VICTORY" : "DEFEAT"}
                  </span>
                  <div>
                    <div className="text-sm font-medium text-white">{b.problem.title}</div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      vs {b.opponent ? `@${b.opponent.username}` : "Opponent"}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div
                    className={`text-sm font-bold font-mono ${
                      b.ratingDelta >= 0 ? "text-emerald-400" : "text-red-400"
                    }`}
                  >
                    {b.ratingDelta >= 0 ? `+${b.ratingDelta}` : b.ratingDelta}
                  </div>
                  <div className="text-xs text-slate-500 font-mono">
                    {new Date(b.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 4: CONTESTS */}
      {activeTab === "contests" && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-8 text-center text-slate-400 space-y-3">
          <Zap className="w-8 h-8 text-cyan-400 mx-auto" />
          <h3 className="text-base font-semibold text-white">Contests & sprint hackathons</h3>
          <p className="text-sm max-w-md mx-auto">
            Participate in Weekly Rated Contests and Company Sprints to earn badges, interview opportunities, and hiring bounties.
          </p>
          <Link
            href="/contests"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors mt-2"
          >
            Explore upcoming contests
          </Link>
        </div>
      )}
    </div>
  );
}
