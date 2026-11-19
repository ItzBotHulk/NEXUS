"use client";

import { useEffect, useState, use } from "react";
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
  TrendingUp,
  Shield,
  ArrowUpRight,
  Sparkles,
  Download,
} from "lucide-react";

interface PublicUserResponse {
  user: {
    id: string;
    username: string;
    image: string | null;
    createdAt: string;
    tier?: {
      tier: string;
      subtier: string;
      name: string;
      color: string;
      minRating: number;
      maxRating: number;
    };
    profile: {
      bio: string | null;
      country: string;
      languages: string;
      currentRank: string;
      rating: number;
      xp: number;
      easySolved: number;
      mediumSolved: number;
      hardSolved: number;
      battlesPlayed: number;
      battlesWon: number;
      currentStreak: number;
      longestStreak: number;
    } | null;
    achievements: Array<{
      unlockedAt: string;
      achievement: {
        code: string;
        name: string;
        description: string;
        icon: string;
      };
    }>;
    submissions: Array<{
      id: string;
      language: string;
      executionTime: number;
      memory: number;
      createdAt: string;
      problem: {
        title: string;
        slug: string;
        difficulty: string;
        category: string;
      };
    }>;
    ratingHistories: Array<{
      oldRating: number;
      newRating: number;
      ratingChange: number;
      createdAt: string;
    }>;
  };
}

export default function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const resolvedParams = use(params);
  const username = resolvedParams.username;

  const [data, setData] = useState<PublicUserResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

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
    setTimeout(() => setCopied(false), 2500);
  };

  const handleExportCard = () => {
    if (!data?.user) return;
    const { user } = data;
    const rating = user.profile?.rating || 1000;
    const tier = user.tier?.name || "Bronze I";
    const battlesWon = user.profile?.battlesWon || 0;
    const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="340" viewBox="0 0 600 340">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0A0D12"/>
          <stop offset="100%" stop-color="#12161F"/>
        </linearGradient>
      </defs>
      <rect width="600" height="340" rx="20" fill="url(#bg)" stroke="#1E2430" stroke-width="2"/>
      <text x="40" y="55" fill="#00C8E5" font-family="monospace" font-size="16" font-weight="bold">CODEQUEST VERIFIED RESUME CARD</text>
      <circle cx="70" cy="120" r="30" fill="#181C26" stroke="#00C8E5" stroke-width="2"/>
      <text x="70" y="128" fill="#00C8E5" font-family="sans-serif" font-size="24" font-weight="bold" text-anchor="middle">${user.username.charAt(0).toUpperCase()}</text>
      <text x="120" y="115" fill="#FFFFFF" font-family="sans-serif" font-size="22" font-weight="bold">${user.username}</text>
      <text x="120" y="135" fill="#9EABC0" font-family="monospace" font-size="13">${tier} • Verified Competitor</text>
      
      <rect x="40" y="180" width="160" height="80" rx="12" fill="#0A0D12" stroke="#2B3547"/>
      <text x="120" y="210" fill="#9EABC0" font-family="monospace" font-size="11" text-anchor="middle">RATING</text>
      <text x="120" y="245" fill="#00C8E5" font-family="monospace" font-size="26" font-weight="bold" text-anchor="middle">${rating}</text>
      
      <rect x="220" y="180" width="160" height="80" rx="12" fill="#0A0D12" stroke="#2B3547"/>
      <text x="300" y="210" fill="#9EABC0" font-family="monospace" font-size="11" text-anchor="middle">BATTLES WON</text>
      <text x="300" y="245" fill="#22C55E" font-family="monospace" font-size="26" font-weight="bold" text-anchor="middle">${battlesWon}</text>
      
      <rect x="400" y="180" width="160" height="80" rx="12" fill="#0A0D12" stroke="#2B3547"/>
      <text x="480" y="210" fill="#9EABC0" font-family="monospace" font-size="11" text-anchor="middle">PLATFORM TIER</text>
      <text x="480" y="245" fill="#C084FC" font-family="sans-serif" font-size="18" font-weight="bold" text-anchor="middle">${tier}</text>
      
      <text x="40" y="305" fill="#9EABC0" font-family="monospace" font-size="11">https://nexus.dev/u/${user.username}</text>
      <text x="560" y="305" fill="#9EABC0" font-family="monospace" font-size="11" text-anchor="end">Server-Authoritative Telemetry</text>
    </svg>`;
    const blob = new Blob([svgContent], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nexus-verified-${user.username}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0D12] text-[#EEF1F5] flex flex-col items-center justify-center p-6">
        <div className="w-12 h-12 border-2 border-cyan-400/20 border-t-cyan-400 rounded-full animate-spin mb-4" />
        <p className="text-sm font-mono text-slate-400">Loading verified candidate resume...</p>
      </div>
    );
  }

  if (error || !data?.user) {
    return (
      <div className="min-h-screen bg-[#0A0D12] text-[#EEF1F5] flex flex-col items-center justify-center p-6">
        <div className="max-w-md w-full p-8 rounded-2xl bg-[#12161F] border border-red-500/20 text-center space-y-4">
          <Shield className="w-12 h-12 text-red-400 mx-auto" />
          <h2 className="text-xl font-bold">Profile Unavailable</h2>
          <p className="text-sm text-slate-400">{error || "User could not be found."}</p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-cyan-400 text-[#0A0D12] hover:bg-cyan-300 transition-colors"
            >
              Return to CodeQuest Arena
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { user } = data;
  const p = user.profile;
  const rating = p?.rating || 1000;
  const tierName = user.tier?.name || "Bronze I";
  const tierColor = user.tier?.color || "#CD7F32";
  const easy = p?.easySolved || 0;
  const medium = p?.mediumSolved || 0;
  const hard = p?.hardSolved || 0;
  const totalSolved = easy + medium + hard;
  const battlesPlayed = p?.battlesPlayed || 0;
  const battlesWon = p?.battlesWon || 0;
  const winRate = battlesPlayed > 0 ? Math.round((battlesWon / battlesPlayed) * 100) : 0;
  const streak = p?.currentStreak || 0;
  const joinedDate = new Date(user.createdAt).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  // Calculate SVG line chart for rating history
  const history = user.ratingHistories || [];
  const chartPoints = history.length > 0 ? history : [{ oldRating: rating, newRating: rating, ratingChange: 0, createdAt: "" }];
  const minR = Math.min(...chartPoints.map((h) => Math.min(h.oldRating, h.newRating)), 900);
  const maxR = Math.max(...chartPoints.map((h) => Math.max(h.oldRating, h.newRating)), 1300);
  const chartWidth = 600;
  const chartHeight = 120;
  const range = maxR - minR || 1;
  const pathD = chartPoints.reduce((acc, pt, idx) => {
    const x = (idx / Math.max(1, chartPoints.length - 1)) * chartWidth;
    const y = chartHeight - ((pt.newRating - minR) / range) * (chartHeight - 20) - 10;
    return idx === 0 ? `M ${x} ${y}` : `${acc} L ${x} ${y}`;
  }, "");

  return (
    <div className="min-h-screen bg-[#0A0D12] text-[#EEF1F5] flex flex-col font-sans">
      {/* Top Navigation */}
      <header className="h-16 border-b border-[#242C3D] bg-[#0A0D12]/95 backdrop-blur px-6 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-cyan-400/10 border border-cyan-400/40 flex items-center justify-center text-cyan-400 font-mono font-bold text-sm group-hover:bg-cyan-400/20 transition-colors">
              N
            </div>
            <span className="font-bold tracking-tight text-white group-hover:text-cyan-400 transition-colors">
              CodeQuest
            </span>
          </Link>
          <div className="hidden sm:flex items-center gap-4 text-xs font-medium text-slate-400">
            <Link href="/problems" className="hover:text-white transition-colors">
              Problem Studio
            </Link>
            <Link href="/battle" className="hover:text-white transition-colors">
              1v1 Arena
            </Link>
            <Link href="/leaderboard" className="hover:text-white transition-colors">
              Leaderboard
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={copyProfileLink}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#242C3D] bg-[#12161F] text-slate-300 hover:text-white hover:border-slate-600 transition-colors"
          >
            {copied ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Link Copied!</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span>Share Resume</span>
              </>
            )}
          </button>
          <button
            onClick={handleExportCard}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#242C3D] bg-[#12161F] text-slate-300 hover:text-white hover:border-slate-600 transition-colors"
            title="Download verified resume card (SVG)"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export Card</span>
          </button>
          <Link
            href={`/battle?challenge=${encodeURIComponent(user.username)}`}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-lg bg-cyan-400 text-[#0A0D12] hover:bg-cyan-300 transition-colors shadow-sm"
          >
            <Swords className="w-3.5 h-3.5" />
            <span>Duel Candidate</span>
          </Link>
        </div>
      </header>

      {/* Main Resume Canvas */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-6 md:p-10 space-y-8">
        {/* Candidate Resume Header Card */}
        <div className="p-8 rounded-2xl bg-[#12161F] border border-[#242C3D] relative overflow-hidden shadow-xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-400/5 blur-[120px] rounded-full pointer-events-none" />

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
            {/* Identity */}
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 rounded-2xl bg-[#1A202C] border-2 border-cyan-400/30 flex items-center justify-center font-bold text-3xl text-cyan-400 shadow-md">
                {user.username.charAt(0).toUpperCase()}
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-2xl font-bold tracking-tight text-white">{user.username}</h1>
                  <span
                    className="px-2.5 py-0.5 rounded-full text-xs font-semibold font-mono border"
                    style={{
                      borderColor: tierColor,
                      color: tierColor,
                      backgroundColor: `${tierColor}15`,
                    }}
                  >
                    {tierName}
                  </span>
                  <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    Verified Competitor
                  </span>
                </div>
                <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                  {p?.bio || "Algorithmic software engineer specializing in high-performance competitive programming and full-stack architecture."}
                </p>
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1 font-mono">
                  <span className="flex items-center gap-1">
                    <Globe className="w-3.5 h-3.5 text-cyan-400" />
                    {p?.country || "Global"}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Joined {joinedDate}
                  </span>
                  <span className="flex items-center gap-1 text-amber-400">
                    <Flame className="w-3.5 h-3.5 fill-amber-400" />
                    {streak} Day Streak
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="flex items-center gap-3">
              <div className="px-5 py-3 rounded-xl bg-[#0A0D12] border border-[#242C3D] text-center min-w-[110px]">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  Rating
                </div>
                <div className="text-2xl font-mono font-bold text-cyan-400 mt-0.5">
                  {rating}
                </div>
              </div>
              <div className="px-5 py-3 rounded-xl bg-[#0A0D12] border border-[#242C3D] text-center min-w-[110px]">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  Battles Won
                </div>
                <div className="text-2xl font-mono font-bold text-emerald-400 mt-0.5">
                  {battlesWon}
                </div>
              </div>
              <div className="px-5 py-3 rounded-xl bg-[#0A0D12] border border-[#242C3D] text-center min-w-[110px]">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  Win Rate
                </div>
                <div className="text-2xl font-mono font-bold text-white mt-0.5">
                  {winRate}%
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2-Column Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main 2 Cols */}
          <div className="lg:col-span-2 space-y-6">
            {/* Rating Evolution Graph */}
            <div className="p-6 rounded-2xl bg-[#12161F] border border-[#242C3D] space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-sm font-semibold text-white">Rating Trajectory</h3>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  {chartPoints.length} Recorded Battles
                </span>
              </div>

              <div className="h-32 w-full bg-[#0A0D12] rounded-xl border border-[#242C3D] p-3 flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-2 right-3 text-[10px] font-mono text-slate-500">
                  Peak: {maxR} ELO
                </div>
                <div className="absolute bottom-2 left-3 text-[10px] font-mono text-slate-500">
                  Floor: {minR} ELO
                </div>

                <svg className="w-full h-full" viewBox={`0 0 ${chartWidth} ${chartHeight}`} preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="gradientElo" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#00C8E5" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#00C8E5" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  <path
                    d={`${pathD} L ${chartWidth} ${chartHeight} L 0 ${chartHeight} Z`}
                    fill="url(#gradientElo)"
                  />
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#00C8E5"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>

            {/* Solved Problems Breakdown */}
            <div className="p-6 rounded-2xl bg-[#12161F] border border-[#242C3D] space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-sm font-semibold text-white">Algorithmic Problem Solves</h3>
                </div>
                <span className="text-xs font-mono text-cyan-400 font-bold">{totalSolved} Solved</span>
              </div>

              <div className="grid grid-cols-3 gap-4">
                {/* Easy */}
                <div className="p-4 rounded-xl bg-[#0A0D12] border border-[#242C3D] space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-emerald-400">Easy</span>
                    <span className="font-mono text-slate-300">{easy}</span>
                  </div>
                  <div className="h-1.5 w-full bg-[#1A202C] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-400 rounded-full transition-all"
                      style={{ width: `${Math.min(100, (easy / Math.max(1, totalSolved || 1)) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Medium */}
                <div className="p-4 rounded-xl bg-[#0A0D12] border border-[#242C3D] space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-amber-400">Medium</span>
                    <span className="font-mono text-slate-300">{medium}</span>
                  </div>
                  <div className="h-1.5 w-full bg-[#1A202C] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-400 rounded-full transition-all"
                      style={{ width: `${Math.min(100, (medium / Math.max(1, totalSolved || 1)) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Hard */}
                <div className="p-4 rounded-xl bg-[#0A0D12] border border-[#242C3D] space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-rose-400">Hard</span>
                    <span className="font-mono text-slate-300">{hard}</span>
                  </div>
                  <div className="h-1.5 w-full bg-[#1A202C] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-rose-400 rounded-full transition-all"
                      style={{ width: `${Math.min(100, (hard / Math.max(1, totalSolved || 1)) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Verified Submissions */}
            <div className="p-6 rounded-2xl bg-[#12161F] border border-[#242C3D] space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-sm font-semibold text-white">Recent Accepted Solutions</h3>
                </div>
                <span className="text-[11px] font-mono text-slate-500">Live Execution Engine</span>
              </div>

              {user.submissions.length === 0 ? (
                <div className="text-center py-8 text-xs font-mono text-slate-500">
                  No verified submissions recorded yet.
                </div>
              ) : (
                <div className="divide-y divide-[#242C3D]">
                  {user.submissions.map((sub) => (
                    <div key={sub.id} className="py-3 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        <div>
                          <Link
                            href={`/problems/${sub.problem.slug}`}
                            className="font-medium text-slate-200 hover:text-cyan-400 transition-colors"
                          >
                            {sub.problem.title}
                          </Link>
                          <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                            {sub.problem.category}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 font-mono text-[11px] text-slate-400">
                        <span className="px-2 py-0.5 rounded bg-[#1A202C] text-slate-300">
                          {sub.language}
                        </span>
                        <span>{sub.executionTime}ms</span>
                        <span>{(sub.memory / 1024).toFixed(1)}MB</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Achievements & Skills */}
          <div className="space-y-6">
            {/* Battle Summary Card */}
            <div className="p-6 rounded-2xl bg-[#12161F] border border-[#242C3D] space-y-4">
              <div className="flex items-center gap-2">
                <Swords className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-semibold text-white">Arena Record</h3>
              </div>

              <div className="space-y-2.5 font-mono text-xs">
                <div className="flex justify-between p-2.5 rounded-lg bg-[#0A0D12] border border-[#242C3D]">
                  <span className="text-slate-400">Battles Played</span>
                  <span className="text-white font-bold">{battlesPlayed}</span>
                </div>
                <div className="flex justify-between p-2.5 rounded-lg bg-[#0A0D12] border border-[#242C3D]">
                  <span className="text-slate-400">Victories</span>
                  <span className="text-emerald-400 font-bold">{battlesWon}</span>
                </div>
                <div className="flex justify-between p-2.5 rounded-lg bg-[#0A0D12] border border-[#242C3D]">
                  <span className="text-slate-400">Defeats</span>
                  <span className="text-rose-400 font-bold">{battlesPlayed - battlesWon}</span>
                </div>
                <div className="flex justify-between p-2.5 rounded-lg bg-[#0A0D12] border border-[#242C3D]">
                  <span className="text-slate-400">Longest Streak</span>
                  <span className="text-amber-400 font-bold">{p?.longestStreak || streak} Days</span>
                </div>
              </div>
            </div>

            {/* Badges / Achievements */}
            <div className="p-6 rounded-2xl bg-[#12161F] border border-[#242C3D] space-y-4">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-semibold text-white">Earned Badges</h3>
              </div>

              {user.achievements.length === 0 ? (
                <p className="text-xs text-slate-500 font-mono">No achievements unlocked yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {user.achievements.map((ach) => (
                    <div
                      key={ach.achievement.code}
                      className="p-3 rounded-xl bg-[#0A0D12] border border-[#242C3D] flex items-center gap-3"
                    >
                      <div className="text-xl">{ach.achievement.icon}</div>
                      <div>
                        <div className="text-xs font-semibold text-white">{ach.achievement.name}</div>
                        <div className="text-[10px] text-slate-400">{ach.achievement.description}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Verified Skills */}
            <div className="p-6 rounded-2xl bg-[#12161F] border border-[#242C3D] space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-semibold text-white">Verified Stack</h3>
              </div>
              <div className="flex flex-wrap gap-2 pt-1 font-mono text-[11px]">
                {["TypeScript", "Python 3", "JavaScript", "C++", "Algorithms", "Dynamic Programming", "Graph Theory"].map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-lg bg-[#0A0D12] border border-[#242C3D] text-slate-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
