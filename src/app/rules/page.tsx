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
  Clock,
  DollarSign,
  FileCode,
  Check,
} from "lucide-react";
import { LandingNavbar } from "@/components/landing/Navbar";
import { LandingFooter } from "@/components/landing/Footer";

export default function RulesPage() {
  const router = useRouter();
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [activeTab, setActiveTab] = useState<"rules" | "perks" | "contests">("rules");

  const handleEnterArena = () => {
    if (typeof window !== "undefined") {
      if (dontShowAgain) {
        localStorage.setItem("nexus_rules_never_show", "true");
      }
      localStorage.setItem("nexus_rules_acknowledged", "true");
    }
    router.push("/dashboard");
  };

  const handleLeaveAndNeverShow = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("nexus_rules_never_show", "true");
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
            <span>Developer Arena Protocols & Rules</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-3">
            Arena Protocols, Developer Perks <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-nexus-purple via-nexus-blue to-emerald-400">
              & Company Hiring Contests
            </span>
          </h1>

          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Review the competitive rules, company hiring benchmarks, and developer rewards.
            Choose to enter the arena and begin coding, or leave and dismiss this page.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
          <button
            onClick={() => setActiveTab("rules")}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              activeTab === "rules"
                ? "bg-nexus-purple text-white shadow-glow-purple"
                : "bg-surface-card border border-surface-border text-slate-400 hover:text-white"
            }`}
          >
            <ShieldCheck className="w-4 h-4" /> 1. Arena Rules & Anti-Cheat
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

        {/* SECTION 1: ARENA RULES & CODE OF CONDUCT */}
        {activeTab === "rules" && (
          <div className="space-y-4 mb-10">
            <div className="p-6 rounded-2xl bg-surface-card border border-surface-border space-y-2">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-nexus-purple/20 flex items-center justify-center text-nexus-purpleGlow shrink-0 mt-0.5">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white mb-1">
                    Rule 01: Zero-Tolerance Sentinel Anti-Cheat
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    CodeQuest executes automated telemetry on every submission. Tab-switching frequency,
                    AST syntax similarity to online solutions, and clipboard paste bursts are analyzed
                    in real time. AI code generation or collusion in rated duels results in immediate
                    account suspension and permanent disqualification from all company hiring pools.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-surface-card border border-surface-border space-y-2">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-nexus-blue/20 flex items-center justify-center text-nexus-blue shrink-0 mt-0.5">
                  <Swords className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white mb-1">
                    Rule 02: 1v1 Battle Arena Duels
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Both competitors receive the exact same problem statement simultaneously. Scoring
                    rewards computational efficiency, memory bounds, and time to submission. Forfeiting
                    or disconnecting mid-duel deducts ELO rating.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-surface-card border border-surface-border space-y-2">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400 shrink-0 mt-0.5">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white mb-1">
                    Rule 03: Rating Integrity & Progression
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Every coder starts at <strong>Bronze (1200 Elo)</strong>. Solve problems and win arena
                    duels to climb through Silver (1450+), Gold (1650+), and Diamond (1850+). Your rating is
                    public and verified directly on your profile.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SECTION 2: DEVELOPER PERKS & REWARDS */}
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
                Clear company contest benchmarks to skip traditional resume screenings and HR phone calls.
                Top 10 finishers receive direct vouchers to technical engineering rounds with
                partner tech organizations.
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
                Company-sponsored hackathons feature dedicated prize pools (₹50,000 to ₹5,00,000 cash grants)
                and signing bonuses paid upon joining as an engineering hire.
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
                Opt into Scouted Mode to make your verified score visible in the enterprise recruiter pool.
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
                your coding speed, clean code habits, and algorithmic depth.
              </p>
            </div>
          </div>
        )}

        {/* SECTION 3: COMPANY CONTESTS & RATING GATES */}
        {activeTab === "contests" && (
          <div className="space-y-4 mb-10">
            <div className="p-6 rounded-2xl bg-surface-card border border-surface-border space-y-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Building2 className="w-5 h-5 text-emerald-400" />
                How Company Contests Work
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Verified companies (FinScale, Stripe, Acme Cloud, etc.) host timed hackathons with custom
                algorithmic problems and real engineering roles attached (₹18,00,000 - ₹35,00,000+).
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2">
                <div className="p-3.5 rounded-xl bg-[#0C0F17] border border-surface-border">
                  <div className="font-bold text-white mb-1">1. Check Rating Gate</div>
                  <div className="text-slate-400 text-[11px]">Make sure your rating clears the qualification bar.</div>
                </div>
                <div className="p-3.5 rounded-xl bg-[#0C0F17] border border-surface-border">
                  <div className="font-bold text-white mb-1">2. Enter Arena Under Timer</div>
                  <div className="text-slate-400 text-[11px]">Solve problem test cases in the live contest studio.</div>
                </div>
                <div className="p-3.5 rounded-xl bg-[#0C0F17] border border-surface-border">
                  <div className="font-bold text-white mb-1">3. Get Interviewed</div>
                  <div className="text-slate-400 text-[11px]">Top performers are shortlisted and invited to final rounds.</div>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-surface-card border border-surface-border space-y-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Lock className="w-5 h-5 text-amber-400" />
                The Rating Gate ("The Catch")
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                To eliminate resume spam and respect engineering time, companies set strict minimum rating
                prerequisites. If you fall below a contest threshold, sharpen your skills in the 1v1 Arena!
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-center pt-1">
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                  <div className="font-bold text-amber-400">1200+ Bronze</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Junior & Intern Tracks</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-400/10 border border-slate-400/20">
                  <div className="font-bold text-slate-300">1450+ Silver</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Core Software Engineers</div>
                </div>
                <div className="p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
                  <div className="font-bold text-yellow-400">1650+ Gold</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Senior / Systems Specialists</div>
                </div>
                <div className="p-3 rounded-xl bg-cyan-400/10 border border-cyan-400/20">
                  <div className="font-bold text-cyan-400">1850+ Diamond</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Elite Principal Engineers</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* BOTTOM ACTION DOCK: LEAVE & NEVER SHOW AGAIN vs ENTER CODING ARENA */}
        <div className="glass-card rounded-2xl border border-surface-border p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl bg-surface-card">
          <div className="flex items-center gap-3">
            <input
              id="dontShow"
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
              className="w-4 h-4 rounded border-surface-border text-nexus-purple focus:ring-nexus-purple bg-[#0C0F17] cursor-pointer"
            />
            <label htmlFor="dontShow" className="text-xs text-slate-300 cursor-pointer select-none">
              I understand the rules. <strong className="text-white">Do not show this rules page again</strong>.
            </label>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto">
            {/* OPTION 1: LEAVE & NOT ENTER AGAIN */}
            <button
              onClick={handleLeaveAndNeverShow}
              className="w-1/2 md:w-auto py-3 px-5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-[#0C0F17] border border-surface-border transition-all flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4 text-slate-500" /> Leave & Do Not Enter Again
            </button>

            {/* OPTION 2: ENTER CODING ARENA */}
            <button
              onClick={handleEnterArena}
              className="w-1/2 md:w-auto py-3 px-6 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-nexus-purple to-nexus-blue hover:opacity-95 shadow-glow-purple transition-all flex items-center justify-center gap-2"
            >
              <Swords className="w-4 h-4" /> Enter Coding Arena <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
