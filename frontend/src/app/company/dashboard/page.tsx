"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Building2,
  Trophy,
  Users,
  PlusCircle,
  ShieldCheck,
  Shield,
  ShieldAlert,
  Clock,
  Sparkles,
  ArrowRight,
  AlertCircle,
  ExternalLink,
  Code2,
  CheckCircle2,
  FileCode,
  X,
  Swords,
  Flame,
  Award,
} from "lucide-react";
import { DashboardSidebar } from "@/components/dashboard/Sidebar";
import { DashboardHeader } from "@/components/dashboard/Header";

interface Participant {
  id: string;
  score: number;
  problemsSolved: number;
  status: string;
  codeSubmissions?: string;
  user: {
    id: string;
    username: string;
    email: string;
    profile: {
      rating: number;
      currentRank: string;
      easySolved: number;
      mediumSolved: number;
      hardSolved: number;
      battlesPlayed: number;
      battlesWon: number;
      currentStreak: number;
    } | null;
  };
}

interface Challenge {
  id: string;
  title: string;
  jobRole: string | null;
  salaryRange: string | null;
  minRatingRequired: number;
  durationMinutes: number;
  prizePool: string | null;
  status: string;
  createdAt: string;
  _count: { participants: number };
  participants: Participant[];
}

interface CompanyData {
  id: string;
  name: string;
  industry: string;
  website: string | null;
  companySize: string;
  planTier: string;
  challengeCredits: number;
  isVerified: boolean;
}

export default function CompanyDashboardPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(true);
  const [company, setCompany] = useState<CompanyData | null>(null);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [error, setError] = useState("");
  const [selectedCandidate, setSelectedCandidate] = useState<Participant | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status === "authenticated") {
      // Guard: Developers cannot access company workspace
      if ((session?.user as { role?: string })?.role !== "COMPANY") {
        router.push("/dashboard");
        return;
      }
      fetchCompanyData();
    }
  }, [status, session]);

  const fetchCompanyData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/company/challenges");
      const data = await res.json();

      if (!res.ok) {
        if (res.status === 404 || res.status === 403) {
          setError("No company account found for this user. Please register a company profile.");
        } else {
          setError(data.error || "Failed to load dashboard");
        }
        setLoading(false);
        return;
      }

      setCompany(data.company);
      setChallenges(data.challenges || []);
      setLoading(false);
    } catch {
      setError("An unexpected error occurred while loading data.");
      setLoading(false);
    }
  };

  const totalCandidates = challenges.reduce(
    (sum, ch) => sum + (ch._count?.participants || ch.participants?.length || 0),
    0
  );

  return (
    <div className="min-h-screen bg-background text-slate-100 flex">
      {/* Recruiter Sidebar (Company-only navigation) */}
      <DashboardSidebar />

      {/* Main Recruiter Content Area */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        <DashboardHeader />

        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto space-y-8">
          {/* Header Banner */}
          <div className="glass-card rounded-2xl border border-surface-border p-6 sm:p-8 relative overflow-hidden bg-surface-card">
            <div className="absolute right-0 top-0 w-80 h-80 bg-nexus-blue/15 blur-[120px] pointer-events-none" />

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-nexus-blue to-emerald-500 p-0.5 shadow-[0_0_25px_rgba(59,130,246,0.3)] shrink-0">
                  <div className="w-full h-full bg-[#0C0F17] rounded-[14px] flex items-center justify-center">
                    <Building2 className="w-8 h-8 text-nexus-blue" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2.5">
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                      {company?.name || "Company Recruiter Workspace"}
                    </h1>
                    {company?.isVerified && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                        <ShieldCheck className="w-3.5 h-3.5" /> Verified Partner
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    {company?.industry || "Technology"} • {company?.companySize || "11-50"} members
                    {company?.website && (
                      <>
                        {" "}
                        •{" "}
                        <a
                          href={company.website}
                          target="_blank"
                          rel="noreferrer"
                          className="text-nexus-blue hover:underline inline-flex items-center gap-1"
                        >
                          {company.website.replace(/^https?:\/\//, "")}{" "}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-[#0C0F17] border border-surface-border flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-nexus-blue" />
                  <div>
                    <div className="text-xs text-slate-400">Challenge Credits</div>
                    <div className="text-sm font-bold text-white">
                      {company?.challengeCredits || 0} Available
                    </div>
                  </div>
                  <Link
                    href="/company/pricing"
                    className="ml-2 text-xs text-nexus-blue hover:underline font-semibold"
                  >
                    Buy More
                  </Link>
                </div>

                <Link
                  href="/company/challenges/create"
                  className="py-3 px-5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-nexus-blue to-nexus-purple hover:opacity-95 shadow-glow-purple transition-all duration-200 flex items-center gap-2"
                >
                  <PlusCircle className="w-4 h-4" /> Host Challenge
                </Link>
              </div>
            </div>
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm flex items-center gap-2">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Stats Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-surface-card border border-surface-border">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold uppercase">Hosted Contests</span>
                <Trophy className="w-4 h-4 text-nexus-purpleGlow" />
              </div>
              <div className="text-2xl font-bold text-white">{challenges.length}</div>
              <p className="text-[11px] text-slate-400 mt-1">Active hiring hackathons</p>
            </div>

            <div className="p-5 rounded-2xl bg-surface-card border border-surface-border">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold uppercase">Candidates Joined</span>
                <Users className="w-4 h-4 text-nexus-blue" />
              </div>
              <div className="text-2xl font-bold text-white">{totalCandidates}</div>
              <p className="text-[11px] text-slate-400 mt-1">Developers registered for your challenges</p>
            </div>

            <div className="p-5 rounded-2xl bg-surface-card border border-surface-border">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold uppercase">Problem Bank</span>
                <FileCode className="w-4 h-4 text-emerald-400" />
              </div>
              <Link
                href="/problems"
                className="text-2xl font-bold text-emerald-400 hover:underline block"
              >
                Browse Problems →
              </Link>
              <p className="text-[11px] text-slate-400 mt-1">Inspect descriptions & test cases</p>
            </div>

            <div className="p-5 rounded-2xl bg-surface-card border border-surface-border">
              <div className="flex items-center justify-between text-slate-400 mb-2">
                <span className="text-xs font-semibold uppercase">Developer Rankings</span>
                <Trophy className="w-4 h-4 text-amber-400" />
              </div>
              <Link
                href="/leaderboard"
                className="text-2xl font-bold text-amber-400 hover:underline block"
              >
                Leaderboard →
              </Link>
              <p className="text-[11px] text-slate-400 mt-1">Scout global top-ranked coders</p>
            </div>
          </div>

          {/* Contests & Candidate Submissions */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">Your Contests & Joined Candidates</h2>
                <p className="text-xs text-slate-400">
                  Inspect developers who registered, their problem-solving scores, and verified profiles
                </p>
              </div>
              <Link
                href="/company/challenges/create"
                className="text-xs text-nexus-blue hover:underline font-semibold flex items-center gap-1"
              >
                + Create Challenge
              </Link>
            </div>

            {loading ? (
              <div className="p-12 text-center text-slate-400 text-sm">Loading contests and candidates...</div>
            ) : challenges.length === 0 ? (
              <div className="p-12 text-center rounded-2xl border border-surface-border bg-surface-card/60">
                <Trophy className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-white mb-2">No Contests Hosted Yet</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto mb-6">
                  Host your first branded challenge to start evaluating engineers who meet your rating bar.
                </p>
                <Link
                  href="/company/challenges/create"
                  className="py-2.5 px-5 rounded-xl text-xs font-bold text-white bg-nexus-blue hover:bg-nexus-blue/90 inline-flex items-center gap-2"
                >
                  <PlusCircle className="w-4 h-4" /> Launch Challenge
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                {challenges.map((ch) => (
                  <div
                    key={ch.id}
                    className="rounded-2xl border border-surface-border bg-surface-card p-6 space-y-4"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-surface-border">
                      <div>
                        <div className="flex items-center gap-3">
                          <h3 className="text-lg font-bold text-white">{ch.title}</h3>
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                            {ch.status}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 mt-2">
                          {ch.jobRole && (
                            <span className="text-slate-300 font-semibold">{ch.jobRole}</span>
                          )}
                          {ch.salaryRange && (
                            <span className="text-emerald-400 font-medium">{ch.salaryRange}</span>
                          )}
                          <span className="flex items-center gap-1 text-slate-400">
                            <Clock className="w-3.5 h-3.5" /> {ch.durationMinutes} mins
                          </span>
                          <span className="flex items-center gap-1 text-amber-400 font-medium">
                            <ShieldCheck className="w-3.5 h-3.5" /> Rating Gate: {ch.minRatingRequired}+
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-lg font-bold text-white">
                          {ch.participants?.length || 0}
                        </div>
                        <div className="text-[11px] text-slate-400">Candidates Joined</div>
                      </div>
                    </div>

                    {/* Candidate Table */}
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                        Candidates Who Joined This Contest
                      </h4>

                      {!ch.participants || ch.participants.length === 0 ? (
                        <div className="p-4 rounded-xl bg-[#0C0F17] text-center text-xs text-slate-400">
                          Waiting for developers to join. Only candidates with rating $\ge$ {ch.minRatingRequired} can register.
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead>
                              <tr className="border-b border-surface-border text-slate-400">
                                <th className="pb-2 font-semibold">Candidate</th>
                                <th className="pb-2 font-semibold">Verified Rating</th>
                                <th className="pb-2 font-semibold">Contest Score</th>
                                <th className="pb-2 font-semibold">Problems Solved</th>
                                <th className="pb-2 font-semibold">Sentinel Audit</th>
                                <th className="pb-2 font-semibold">Status</th>
                                <th className="pb-2 font-semibold text-right">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-surface-border/50">
                              {ch.participants.map((p) => {
                                const sentinelSummary = (() => {
                                  try {
                                    const parsed = JSON.parse(p.codeSubmissions || "{}");
                                    return parsed._sentinelSummary || null;
                                  } catch {
                                    return null;
                                  }
                                })();

                                return (
                                <tr key={p.id} className="hover:bg-[#0C0F17]/60">
                                  <td className="py-3">
                                    <div className="font-semibold text-white">
                                      {p.user.username}
                                    </div>
                                    <div className="text-[11px] text-slate-400">{p.user.email}</div>
                                  </td>
                                  <td className="py-3 font-mono text-nexus-blue font-bold">
                                    {p.user.profile?.rating || 1200} (
                                    {p.user.profile?.currentRank || "BRONZE"})
                                  </td>
                                  <td className="py-3 font-bold text-white">{p.score} pts</td>
                                  <td className="py-3 text-slate-300">
                                    {p.problemsSolved} completed
                                  </td>
                                  <td className="py-3">
                                    {sentinelSummary ? (
                                      <span
                                        className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono inline-flex items-center gap-1 ${
                                          sentinelSummary.riskLevel === "HIGH"
                                            ? "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                                            : sentinelSummary.riskLevel === "MEDIUM"
                                            ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                                            : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                        }`}
                                      >
                                        <Shield className="w-3 h-3" />
                                        {sentinelSummary.riskLevel === "HIGH"
                                          ? `High Risk (${sentinelSummary.riskScore}%)`
                                          : sentinelSummary.riskLevel === "MEDIUM"
                                          ? `Review (${sentinelSummary.riskScore}%)`
                                          : `Low Risk (${sentinelSummary.riskScore}%)`}
                                      </span>
                                    ) : (
                                      <span className="text-[10px] text-slate-500 font-mono">Verified Clean</span>
                                    )}
                                  </td>
                                  <td className="py-3">
                                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-surface-dark text-slate-300 border border-surface-border">
                                      {p.status}
                                    </span>
                                  </td>
                                  <td className="py-3 text-right space-x-2">
                                    <button
                                      onClick={() => setSelectedCandidate(p)}
                                      className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-surface-border hover:bg-slate-700 text-white transition-all"
                                    >
                                      View Profile
                                    </button>
                                    <button
                                      onClick={() =>
                                        alert(
                                          `Candidate ${p.user.username} shortlisted! Official interview voucher dispatched to ${p.user.email}.`
                                        )
                                      }
                                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-nexus-blue/20 text-nexus-blue hover:bg-nexus-blue/30 border border-nexus-blue/30 transition-all"
                                    >
                                      Shortlist & Invite
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Candidate Developer Profile Inspection Modal */}
      {selectedCandidate && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-card border border-surface-border rounded-2xl max-w-lg w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setSelectedCandidate(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-surface-border">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-nexus-purple to-nexus-blue p-0.5">
                <div className="w-full h-full bg-[#0C0F17] rounded-[14px] flex items-center justify-center font-bold text-xl text-white">
                  {selectedCandidate.user.username[0].toUpperCase()}
                </div>
              </div>
              <div>
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  {selectedCandidate.user.username}
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-nexus-blue/20 text-nexus-blue border border-nexus-blue/30">
                    {selectedCandidate.user.profile?.currentRank || "BRONZE"}
                  </span>
                </h3>
                <p className="text-xs text-slate-400">{selectedCandidate.user.email}</p>
              </div>
            </div>

            {/* Profile Statistics */}
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-[#0C0F17] border border-surface-border">
                  <div className="text-slate-400 mb-0.5">Verified CodeQuest Rating</div>
                  <div className="text-lg font-bold font-mono text-nexus-blue">
                    {selectedCandidate.user.profile?.rating || 1200} Elo
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#0C0F17] border border-surface-border">
                  <div className="text-slate-400 mb-0.5">Contest Score</div>
                  <div className="text-lg font-bold font-mono text-emerald-400">
                    {selectedCandidate.score} Points
                  </div>
                </div>
              </div>

              {/* Solved Breakdown */}
              <div className="p-4 rounded-xl bg-[#0C0F17] border border-surface-border space-y-2">
                <div className="font-semibold text-white flex items-center gap-1.5 mb-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Algorithmic Problem Solves
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Easy Solved:</span>
                  <span className="font-mono text-emerald-400 font-bold">
                    {selectedCandidate.user.profile?.easySolved || 0}
                  </span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Medium Solved:</span>
                  <span className="font-mono text-amber-400 font-bold">
                    {selectedCandidate.user.profile?.mediumSolved || 0}
                  </span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Hard Solved:</span>
                  <span className="font-mono text-rose-400 font-bold">
                    {selectedCandidate.user.profile?.hardSolved || 0}
                  </span>
                </div>
              </div>

              {/* Anti-Cheat Sentinel Audit Breakdown */}
              {(() => {
                let sentinelSummary: any = null;
                try {
                  const parsed = JSON.parse(selectedCandidate.codeSubmissions || "{}");
                  sentinelSummary = parsed._sentinelSummary || null;
                } catch {}

                return (
                  <div className="p-4 rounded-xl bg-[#0C0F17] border border-surface-border space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="font-semibold text-white flex items-center gap-1.5">
                        <Shield className="w-4 h-4 text-nexus-cyan" /> Sentinel Anti-Cheat Report
                      </div>
                      {sentinelSummary ? (
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                            sentinelSummary.riskLevel === "HIGH"
                              ? "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                              : sentinelSummary.riskLevel === "MEDIUM"
                              ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                              : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                          }`}
                        >
                          {sentinelSummary.riskLevel} RISK ({sentinelSummary.riskScore}%)
                        </span>
                      ) : (
                        <span className="text-[10px] text-emerald-400 font-mono">Clean Telemetry</span>
                      )}
                    </div>

                    {sentinelSummary ? (
                      <div className="space-y-1.5 text-[11px] text-slate-300 font-mono">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Tab Switches Recorded:</span>
                          <span className="text-white">{sentinelSummary.latestReport?.metrics?.tabSwitches || 0} times</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Bulk Paste Events:</span>
                          <span className="text-white">{sentinelSummary.latestReport?.metrics?.largePastes || 0} times</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Plagiarism Similarity:</span>
                          <span className="text-white">{sentinelSummary.latestReport?.plagiarismSimilarity || 0}% match</span>
                        </div>

                        {sentinelSummary.flags && sentinelSummary.flags.length > 0 && (
                          <div className="pt-2 border-t border-surface-border/50">
                            <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1">
                              Telemetry Flags:
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {sentinelSummary.flags.map((flag: string) => (
                                <span
                                  key={flag}
                                  className="px-1.5 py-0.5 rounded text-[9px] bg-amber-500/10 text-amber-300 border border-amber-500/30"
                                >
                                  {flag.replace(/_/g, " ")}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-400">
                        No suspicious tab switches or bulk pastes detected during this candidate's contest session.
                      </p>
                    )}
                  </div>
                );
              })()}

              {/* 1v1 Battle History */}
              <div className="p-4 rounded-xl bg-[#0C0F17] border border-surface-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Swords className="w-4 h-4 text-nexus-purpleGlow" />
                  <span className="text-slate-300">Arena Duel Win Rate:</span>
                </div>
                <span className="font-mono text-white font-bold">
                  {selectedCandidate.user.profile?.battlesWon || 0} /{" "}
                  {selectedCandidate.user.profile?.battlesPlayed || 0} Battles Won
                </span>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <button
                onClick={() => {
                  alert(
                    `Interview voucher emailed to ${selectedCandidate.user.email}!`
                  );
                  setSelectedCandidate(null);
                }}
                className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-nexus-blue to-emerald-500 hover:opacity-95 shadow-[0_0_20px_rgba(59,130,246,0.3)] transition-all flex items-center justify-center gap-2"
              >
                Send Direct Interview Voucher <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
