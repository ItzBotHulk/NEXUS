"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Swords,
  Trophy,
  Building2,
  Sparkles,
  ArrowRight,
  LogOut,
  AlertTriangle,
  Gift,
  CheckCircle2,
  Lock,
  Terminal,
  Zap,
  Code2,
} from "lucide-react";
import { LandingNavbar } from "@/components/landing/Navbar";

export default function RulesAndPerksPage() {
  const router = useRouter();
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [activeTab, setActiveTab] = useState<"rules" | "perks" | "contests">("rules");

  const handleEnterArena = () => {
    if (dontShowAgain && typeof window !== "undefined") {
      localStorage.setItem("nexus_rules_acknowledged", "true");
    }
    router.push("/dashboard");
  };

  const handleLeave = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("nexus_rules_acknowledged", "true");
    }
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-background text-slate-100 selection:bg-nexus-purple selection:text-white">
      <LandingNavbar />

      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        {/* Header Briefing */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-nexus-purple/10 border border-nexus-purple/30 text-xs font-semibold text-nexus-purpleGlow mb-4 animate-pulse">
            <Terminal className="w-3.5 h-3.5" />
            <span>Developer Briefing & Code of Conduct</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-3">
            Welcome to the Arena, Coder. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-nexus-purple via-nexus-blue to-emerald-400">
              Rules, Perks & Company Contests
            </span>
          </h1>

          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Before entering live 1v1 duels and company hiring challenges, review the competitive
            protocols, developer rewards, and how to qualify for top-tier tech opportunities.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <button
            onClick={() => setActiveTab("rules")}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              activeTab === "rules"
                ? "bg-nexus-purple text-white shadow-glow-purple"
                : "bg-surface-card border border-surface-border text-slate-400 hover:text-white"
            }`}
          >
            <ShieldCheck className="w-4 h-4" /> 1. Arena Protocols & Rules
          </button>

          <button
            onClick={() => setActiveTab("perks")}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              activeTab === "perks"
                ? "bg-nexus-blue text-white shadow-[0_0_20px_rgba(59,130,246,0.4)]"
                : "bg-surface-card border border-surface-border text-slate-400 hover:text-white"
            }`}
          >
            <Gift className="w-4 h-4" /> 2. Developer Perks & Rewards
          </button>

          <button
            onClick={() => setActiveTab("contests")}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              activeTab === "contests"
                ? "bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.4)]"
                : "bg-surface-card border border-surface-border text-slate-400 hover:text-white"
            }`}
          >
            <Building2 className="w-4 h-4" /> 3. Company Contests & Rating Gates
          </button>
        </div>

        {/* Tab 1: RULES & CODE OF CONDUCT */}
        {activeTab === "rules" && (
          <div className="space-y-4 mb-10">
            <div className="p-6 rounded-2xl bg-surface-card border border-surface-border">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-nexus-purple/20 flex items-center justify-center text-nexus-purpleGlow shrink-0 mt-0.5">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white mb-1">
                    Protocol 01: Zero Tolerance Anti-Cheat & Plagiarism
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    CodeQuest runs continuous telemetry during 1v1 battles and company challenges. Tab-switching,
                    clipboard injection anomalies, and AST code similarities are analyzed in real time.
                    Collusion or AI auto-generation in rated contests results in immediate rating reset
                    and disqualification from enterprise hiring tracks.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-surface-card border border-surface-border">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-nexus-blue/20 flex items-center justify-center text-nexus-blue shrink-0 mt-0.5">
                  <Swords className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white mb-1">
                    Protocol 02: Real-Time 1v1 Battle Mechanics
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    In 1v1 Arena battles, both participants race against the clock on identical algorithmic
                    problems. Your score depends on test-case correctness, execution runtime (milliseconds),
                    and speed of submission. Early forfeits or disconnects penalize your competitive Elo rating.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-surface-card border border-surface-border">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400 shrink-0 mt-0.5">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white mb-1">
                    Protocol 03: Rating Integrity & Rank Tiers
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    All new developers start at <strong>Bronze Rank (1200 Elo)</strong>. Every verified win
                    advances you toward Silver (1450+), Gold (1650+), and Diamond (1850+). Your rating is
                    immutable and verified on your public profile to prove engineering excellence.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: DEVELOPER PERKS & REWARDS */}
        {activeTab === "perks" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
            <div className="p-6 rounded-2xl bg-surface-card border border-surface-border">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-3">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white mb-1">
                Direct Fast-Track Interview Vouchers
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Clear company challenge benchmarks to skip resume screening and recruiter phone calls.
                Top 10 finishers receive direct invitations to technical engineering rounds with
                partner tech companies.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-surface-card border border-surface-border">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mb-3">
                <Trophy className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white mb-1">
                Cash Bounties & Signing Grants
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Many company hackathons include dedicated cash prize pools (₹50,000 to ₹5,00,000) and signing
                bonuses paid upon joining as an engineering team member.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-surface-card border border-surface-border">
              <div className="w-10 h-10 rounded-xl bg-nexus-blue/20 text-nexus-blue flex items-center justify-center mb-3">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white mb-1">
                "Get Scouted" Reverse Inbound
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Opt into Scouted Mode to make your verified score visible in the enterprise talent pool.
                Recruiters can proactively search your rating and reach out directly with high-paying offers.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-surface-card border border-surface-border">
              <div className="w-10 h-10 rounded-xl bg-nexus-purple/20 text-nexus-purpleGlow flex items-center justify-center mb-3">
                <Code2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white mb-1">
                Verifiable Proof-of-Skill Portfolio
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Share your live CodeQuest profile with prospective employers as undeniable, objective proof of
                your coding speed, clean code habits, and problem-solving composure.
              </p>
            </div>
          </div>
        )}

        {/* Tab 3: COMPANY CONTESTS & RATING GATES */}
        {activeTab === "contests" && (
          <div className="space-y-4 mb-10">
            <div className="p-6 rounded-2xl bg-surface-card border border-surface-border">
              <h3 className="text-base font-bold text-white mb-2 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-emerald-400" />
                How Company Hiring Contests Work
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                Verified companies (Stripe, FinScale, Acme Systems, etc.) host timed hackathons with custom
                algorithmic problems and real engineering roles attached (₹18L–₹35L+).
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-surface-dark border border-surface-border">
                  <div className="font-bold text-white mb-1">1. Register</div>
                  <div className="text-slate-400 text-[11px]">Check if your rating clears the contest gate.</div>
                </div>
                <div className="p-3 rounded-xl bg-surface-dark border border-surface-border">
                  <div className="font-bold text-white mb-1">2. Solve Under Timer</div>
                  <div className="text-slate-400 text-[11px]">Pass hidden edge test cases in 60–90 mins.</div>
                </div>
                <div className="p-3 rounded-xl bg-surface-dark border border-surface-border">
                  <div className="font-bold text-white mb-1">3. Get Interviewed</div>
                  <div className="text-slate-400 text-[11px]">Top scorers are reviewed and invited by leads.</div>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-surface-card border border-surface-border">
              <h3 className="text-base font-bold text-white mb-2 flex items-center gap-2">
                <Lock className="w-5 h-5 text-amber-400" />
                The Rating Gate ("The Catch")
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                Companies set minimum rating requirements to ensure high-quality competition. If you are
                below a contest's rating threshold, practice and win duels in the Arena to unlock it!
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs text-center">
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                  <div className="font-bold text-amber-400">1200+ Bronze</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Junior / Interns</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-400/10 border border-slate-400/20">
                  <div className="font-bold text-slate-300">1450+ Silver</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Core Software Eng.</div>
                </div>
                <div className="p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
                  <div className="font-bold text-yellow-400">1650+ Gold</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Senior / Staff</div>
                </div>
                <div className="p-3 rounded-xl bg-cyan-400/10 border border-cyan-400/20">
                  <div className="font-bold text-cyan-400">1850+ Diamond</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Elite Principal</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* BOTTOM ACTION DOCK */}
        <div className="glass-card rounded-2xl border border-surface-border p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl">
          <div className="flex items-center gap-3">
            <input
              id="dontShow"
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
              className="w-4 h-4 rounded border-surface-border text-nexus-purple focus:ring-nexus-purple bg-surface-dark cursor-pointer"
            />
            <label htmlFor="dontShow" className="text-xs text-slate-300 cursor-pointer select-none">
              I understand the protocols. <strong className="text-white">Don't show this briefing page again</strong>.
            </label>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto">
            {/* OPTION 1: Leave & Do Not Enter */}
            <button
              onClick={handleLeave}
              className="w-1/2 md:w-auto py-3 px-5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-surface-dark border border-surface-border transition-all flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4 text-slate-500" /> Leave & Exit
            </button>

            {/* OPTION 2: Enter Coding Arena */}
            <button
              onClick={handleEnterArena}
              className="w-1/2 md:w-auto py-3 px-6 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-nexus-purple to-nexus-blue hover:opacity-95 shadow-glow-purple transition-all flex items-center justify-center gap-2"
            >
              <Swords className="w-4 h-4" /> Enter Coding Arena <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
