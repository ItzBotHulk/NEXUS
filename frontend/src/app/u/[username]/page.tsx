"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { CodeQuestLogo } from "@/components/common/CodeQuestLogo";
import { UserAvatar } from "@/components/common/UserAvatar";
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
  TrendingUp,
  Shield,
  Download,
  Lock,
  Github,
  Linkedin,
  GraduationCap,
} from "lucide-react";
import { getTierForRating } from "@/config/businessRules";

interface PublicProfileData {
  isPrivate: boolean;
  message?: string;
  user?: {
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
  };
  username?: string;
  displayName?: string;
  avatarUrl?: string | null;
  tier?: string;
  rating?: number;
  stats?: {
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
  solvedProblems?: Array<{
    id: string;
    title: string;
    slug: string;
    difficulty: "EASY" | "MEDIUM" | "HARD";
    category: string;
    solvedAt: string;
  }>;
  battleHistory?: Array<{
    id: string;
    battleId: string;
    problem: { title: string; difficulty: string; slug: string };
    score: number;
    hasWon: boolean;
    ratingDelta: number;
    createdAt: string;
    opponent: { username: string; displayName: string; avatarUrl: string | null } | null;
  }>;
  heatmap?: Record<string, number>;
}

export default function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const resolvedParams = use(params);
  const username = resolvedParams.username;

  const [data, setData] = useState<PublicProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "solved" | "duels" | "contests">("overview");
  const [difficultyFilter, setDifficultyFilter] = useState<"ALL" | "EASY" | "MEDIUM" | "HARD">("ALL");

  useEffect(() => {
    async function loadProfile() {
      try {
        setLoading(true);
        const res = await fetch(`/api/user/${encodeURIComponent(username)}`);
        if (!res.ok) {
          if (res.status === 404) {
            setError(`User @${username} was not found on CodeQuest.`);
          } else {
            setError("Failed to load developer profile.");
          }
          return;
        }
        const json = await res.json();
        setData(json);
      } catch (e: any) {
        setError(e?.message || "Failed to connect to CodeQuest API.");
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, [username]);

  const copyProfileLink = () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportCard = () => {
    const user = data?.user || { username, displayName: username };
    const rating = data?.stats?.rating || data?.rating || 1200;
    const tier = data?.stats?.tier || data?.tier || "BRONZE";
    const battlesWon = data?.stats?.battlesWon || 0;

    const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="340" viewBox="0 0 600 340">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0A0D12"/>
          <stop offset="100%" stop-color="#12161F"/>
        </linearGradient>
      </defs>
      <rect width="600" height="340" rx="12" fill="url(#bg)" stroke="#1E2430" stroke-width="2"/>
      <text x="40" y="50" fill="#00C8E5" font-family="sans-serif" font-size="14" font-weight="bold">CODEQUEST VERIFIED RESUME CARD</text>
      <circle cx="70" cy="115" r="30" fill="#181C26" stroke="#00C8E5" stroke-width="2"/>
      <text x="70" y="123" fill="#00C8E5" font-family="sans-serif" font-size="22" font-weight="bold" text-anchor="middle">${(user.displayName || user.username || "U").charAt(0).toUpperCase()}</text>
      <text x="120" y="110" fill="#FFFFFF" font-family="sans-serif" font-size="20" font-weight="bold">${user.displayName || user.username}</text>
      <text x="120" y="130" fill="#9EABC0" font-family="sans-serif" font-size="12">@${user.username} • Verified Competitor</text>
      
      <rect x="40" y="170" width="160" height="75" rx="8" fill="#0A0D12" stroke="#2B3547"/>
      <text x="120" y="200" fill="#9EABC0" font-family="sans-serif" font-size="11" text-anchor="middle">RATING</text>
      <text x="120" y="232" fill="#00C8E5" font-family="monospace" font-size="24" font-weight="bold" text-anchor="middle">${rating}</text>
      
      <rect x="220" y="170" width="160" height="75" rx="8" fill="#0A0D12" stroke="#2B3547"/>
      <text x="300" y="200" fill="#9EABC0" font-family="sans-serif" font-size="11" text-anchor="middle">BATTLES WON</text>
      <text x="300" y="232" fill="#22C55E" font-family="monospace" font-size="24" font-weight="bold" text-anchor="middle">${battlesWon}</text>
      
      <rect x="400" y="170" width="160" height="75" rx="8" fill="#0A0D12" stroke="#2B3547"/>
      <text x="480" y="200" fill="#9EABC0" font-family="sans-serif" font-size="11" text-anchor="middle">PLATFORM TIER</text>
      <text x="480" y="232" fill="#C084FC" font-family="sans-serif" font-size="16" font-weight="bold" text-anchor="middle">${tier}</text>
    </svg>`;

    const blob = new Blob([svgContent], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `codequest-card-${username}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070A10] text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-4xl space-y-6 animate-pulse">
          <div className="h-40 bg-slate-800/40 rounded-lg" />
          <div className="h-96 bg-slate-800/40 rounded-lg" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#070A10] text-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center space-y-4 bg-slate-900/60 border border-slate-800 p-8 rounded-lg">
          <div className="w-12 h-12 rounded-full bg-red-950/60 border border-red-800 text-red-400 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-white">Developer profile not found</h1>
          <p className="text-sm text-slate-400">{error || `User @${username} was not found.`}</p>
          <Link
            href="/problems"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors"
          >
            Explore practice problems
          </Link>
        </div>
      </div>
    );
  }

  // Handle Private Profile View
  if (data.isPrivate) {
    return (
      <div className="min-h-screen bg-[#070A10] text-slate-100 py-12 px-4 sm:px-6">
        <div className="max-w-xl mx-auto space-y-6">
          <div className="flex justify-center mb-6">
            <CodeQuestLogo size="sm" />
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-8 text-center space-y-5">
            <div className="flex justify-center">
              <UserAvatar
                username={data.username || username}
                user={{ username: data.username || username, displayName: data.displayName, avatarUrl: data.avatarUrl }}
                size="2xl"
                shape="rounded"
              />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">
                {data.displayName || data.username || username}
              </h1>
              <div className="text-sm font-mono text-slate-400 mt-0.5">@{data.username || username}</div>
              <div className="mt-2 inline-flex items-center gap-2 px-2.5 py-0.5 rounded text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                <Shield className="w-3.5 h-3.5 text-cyan-400" />
                <span>{data.tier || "BRONZE"} • Rating {data.rating || 1200}</span>
              </div>
            </div>

            <div className="p-4 bg-slate-950/70 border border-slate-800/80 rounded-lg flex items-center gap-3 text-left">
              <Lock className="w-5 h-5 text-amber-400 shrink-0" />
              <div className="text-xs text-slate-400 leading-relaxed">
                <strong className="text-slate-200 block">This profile is private</strong>
                This competitor has chosen to keep their detailed solves, battle logs, and contest activity private.
              </div>
            </div>

            <div className="pt-2 flex justify-center gap-3">
              <button
                onClick={copyProfileLink}
                className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 transition-colors"
              >
                {copied ? "Copied link!" : "Share link"}
              </button>
              <Link
                href="/login"
                className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors"
              >
                Join CodeQuest
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Public Profile View
  const u = data.user!;
  const stats = data.stats!;
  const tierConfig = getTierForRating(stats.rating);

  const filteredProblems = (data.solvedProblems || []).filter((p) => {
    if (difficultyFilter === "ALL") return true;
    return p.difficulty === difficultyFilter;
  });

  return (
    <div className="min-h-screen bg-[#070A10] text-slate-100 py-8 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Navbar Brand Bar */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
          <CodeQuestLogo size="sm" />
          <div className="flex items-center gap-2">
            <button
              onClick={copyProfileLink}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 transition-colors flex items-center gap-1.5"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copied ? "Copied!" : "Share"}</span>
            </button>
            <button
              onClick={handleExportCard}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 transition-colors flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Resume card</span>
            </button>
          </div>
        </div>

        {/* Profile Header Hero */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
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
                    {u.displayName || u.username}
                  </h1>
                  <span className="text-sm font-mono text-slate-400">@{u.username}</span>
                  <span className="px-2 py-0.5 rounded text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                    {stats.tier}
                  </span>
                </div>

                <p className="text-sm text-slate-300 max-w-xl">
                  {u.bio || "Competitive Coder on CodeQuest."}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1">
                  {u.college && (
                    <span className="flex items-center gap-1.5 text-slate-300">
                      <GraduationCap className="w-4 h-4 text-cyan-400" />
                      <span>
                        {u.college} {u.gradYear ? `'${String(u.gradYear).slice(-2)}` : ""}
                      </span>
                    </span>
                  )}
                  {u.githubUrl && (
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
                  {u.linkedinUrl && (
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
                  <span className="flex items-center gap-1 text-emerald-400 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Verified Competitor</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-slate-800 flex gap-4">
          {[
            { id: "overview", label: "Overview", icon: Trophy },
            { id: "solved", label: `Solved problems (${stats.totalSolved})`, icon: Code2 },
            { id: "duels", label: `Duel history (${stats.battlesPlayed})`, icon: Swords },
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
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-4">
                <div className="text-xs font-mono uppercase text-slate-400">Rating</div>
                <div className="text-2xl font-bold font-mono text-cyan-400 mt-1">{stats.rating}</div>
                <div className="text-[11px] text-slate-400 mt-1">Top {tierConfig.percentile} percentile</div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-4">
                <div className="text-xs font-mono uppercase text-slate-400">Current Streak</div>
                <div className="text-2xl font-bold font-mono text-amber-400 mt-1 flex items-center gap-1.5">
                  <Flame className="w-5 h-5 text-amber-400" />
                  <span>{stats.currentStreak}d</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">Longest: {stats.longestStreak}d</div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-4">
                <div className="text-xs font-mono uppercase text-slate-400">1v1 Win Rate</div>
                <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">{stats.winRate}%</div>
                <div className="text-[11px] text-slate-400 mt-1">{stats.battlesWon} wins / {stats.battlesPlayed} battles</div>
              </div>

              <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-4">
                <div className="text-xs font-mono uppercase text-slate-400">Problems Solved</div>
                <div className="text-2xl font-bold font-mono text-white mt-1">{stats.totalSolved}</div>
                <div className="text-[11px] text-slate-400 mt-1">
                  E: {stats.easySolved} • M: {stats.mediumSolved} • H: {stats.hardSolved}
                </div>
              </div>
            </div>

            {/* Heatmap Grid */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Daily activity log (365 days)</h3>
                <span className="text-xs text-slate-400 font-mono">
                  {Object.values(data.heatmap || {}).reduce((a, b) => a + b, 0)} total actions
                </span>
              </div>

              <div className="overflow-x-auto pb-2">
                <div className="inline-grid grid-rows-7 grid-flow-col gap-1">
                  {Array.from({ length: 52 * 7 }).map((_, i) => {
                    const d = new Date();
                    d.setDate(d.getDate() - (52 * 7 - i));
                    const key = d.toISOString().split("T")[0];
                    const count = (data.heatmap || {})[key] || 0;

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
                        <div className="text-sm font-semibold text-white">{prob.title}</div>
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
            {(data.battleHistory || []).length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm">
                No battle duels recorded yet.
              </div>
            ) : (
              data.battleHistory?.map((b) => (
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
            <h3 className="text-base font-semibold text-white">Contest and challenge history</h3>
            <p className="text-sm max-w-md mx-auto">
              Verified participations in weekly rated contests and corporate algorithmic hiring sprints.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
