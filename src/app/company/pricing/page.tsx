"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Trophy,
  CheckCircle2,
  Sparkles,
  Zap,
  ShieldCheck,
  Code2,
  Building2,
  ArrowRight,
  HelpCircle,
  Clock,
  Filter,
  Loader2,
} from "lucide-react";
import { LandingNavbar } from "@/components/landing/Navbar";
import { LandingFooter } from "@/components/landing/Footer";

export default function CompanyPricingPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [loadingTier, setLoadingTier] = useState<string | null>(null);

  const handleCheckout = async (tierKey: "SPRINT" | "PRO" | "ENTERPRISE") => {
    if (!session?.user) {
      router.push(`/login?callbackUrl=/company/pricing`);
      return;
    }

    if ((session.user as { role?: string }).role !== "COMPANY") {
      router.push("/company/dashboard");
      return;
    }

    try {
      setLoadingTier(tierKey);
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier: tierKey }),
      });

      const data = await res.json();
      if (res.ok && data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error || "Failed to start checkout");
      }
    } catch (err: any) {
      console.error("Checkout error:", err);
      alert("Failed to initiate checkout session");
    } finally {
      setLoadingTier(null);
    }
  };

  const tiers = [
    {
      tierKey: "SPRINT" as const,
      name: "Single Sprint",
      tagline: "Ideal for early-stage startups and urgent single-role hires",
      price: "₹11,999",
      billing: "per challenge",
      badge: null,
      highlight: false,
      features: [
        "1 Branded Coding Challenge",
        "Up to 150 candidate submissions",
        "Select from CodeQuest curated problem bank",
        "Custom Rating Gate filter (e.g. Bronze 1200+ or Silver 1450+)",
        "Automated multi-language code execution",
        "Live real-time challenge leaderboard",
        "Standard test-case pass rate analytics",
      ],
      ctaText: "Host Sprint Challenge",
    },
    {
      tierKey: "PRO" as const,
      name: "Pro Hiring Hackathon",
      tagline: "The gold standard for scaling engineering teams and hackathons",
      price: "₹39,999",
      billing: "per challenge",
      badge: "MOST POPULAR",
      highlight: true,
      features: [
        "1 Major Branded Hackathon & Hiring Challenge",
        "Up to 750 candidate participants",
        "Custom proprietary problem authoring (hidden test cases)",
        "Strict Rating Gate (Gold 1650+ / Diamond 1850+)",
        "Anti-cheat heuristics & tab-switch telemetry",
        "Code playback & execution efficiency profiling",
        "Featured placement on CodeQuest developer home feed",
        "1-Click ATS export (CSV, candidate scorecards)",
        "Direct interview request vouchers for top 10",
      ],
      ctaText: "Launch Pro Hackathon",
    },
    {
      tierKey: "ENTERPRISE" as const,
      name: "Enterprise Arena",
      tagline: "Continuous hiring pipeline with direct access to top 5% talent",
      price: "₹99,999",
      billing: "per month (billed quarterly)",
      badge: "ENTERPRISE",
      highlight: false,
      features: [
        "Unlimited company challenges & take-home assessments",
        "Unlimited candidate evaluations",
        "Direct Talent Sourcing from global leaderboard",
        "Custom company-branded challenge URL & domain",
        "1v1 Live paired technical interview rooms",
        "Plagiarism & AI-generation code detection",
        "Dedicated Engineering Account Executive",
        "Custom SLA & NDA agreement protection",
      ],
      ctaText: "Contact Enterprise Sales",
    },
  ];

  return (
    <div className="min-h-screen bg-background text-slate-100 selection:bg-nexus-purple selection:text-white">
      <LandingNavbar />

      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-nexus-blue/10 border border-nexus-blue/30 text-xs font-semibold text-nexus-blue mb-4">
            <Trophy className="w-3.5 h-3.5" />
            <span>CodeQuest for Organizations & Enterprise</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white mb-5 leading-tight">
            Host Rated Coding Challenges. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-nexus-purple to-nexus-blue">
              Hire Proven Engineers.
            </span>
          </h1>

          <p className="text-slate-400 text-base sm:text-lg">
            Say goodbye to resume noise. Screen candidates with real code execution, enforce minimum
            rating gates, and evaluate the top developers in our competitive arena.
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch mb-20">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={`rounded-2xl p-7 flex flex-col justify-between transition-all duration-300 relative ${
                tier.highlight
                  ? "bg-surface-card border-2 border-nexus-blue shadow-[0_0_35px_rgba(59,130,246,0.25)] -translate-y-2"
                  : "bg-surface-card/60 border border-surface-border hover:border-surface-border/80"
              }`}
            >
              {tier.badge && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-gradient-to-r from-nexus-blue to-nexus-purple text-white shadow-md">
                  {tier.badge}
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xl font-bold text-white">{tier.name}</h3>
                  {tier.highlight ? (
                    <Zap className="w-5 h-5 text-nexus-blue" />
                  ) : (
                    <Building2 className="w-5 h-5 text-slate-500" />
                  )}
                </div>

                <p className="text-xs text-slate-400 min-h-[34px] mb-6">{tier.tagline}</p>

                <div className="flex items-baseline gap-2 mb-6 pb-6 border-b border-surface-border">
                  <span className="text-4xl font-extrabold text-white">{tier.price}</span>
                  <span className="text-xs text-slate-400">{tier.billing}</span>
                </div>

                <div className="space-y-3 mb-8">
                  <div className="text-xs uppercase font-semibold tracking-wider text-slate-300 mb-2">
                    What's included:
                  </div>
                  {tier.features.map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-300">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          tier.highlight ? "text-nexus-blue" : "text-emerald-400"
                        }`}
                      />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <button
                  onClick={() => handleCheckout(tier.tierKey)}
                  disabled={loadingTier !== null}
                  className={`w-full py-3 px-4 rounded-xl text-sm font-bold transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 ${
                    tier.highlight
                      ? "bg-gradient-to-r from-nexus-blue to-nexus-purple text-white hover:opacity-95 shadow-glow-purple"
                      : "bg-surface-border hover:bg-surface-border/80 text-white"
                  }`}
                >
                  {loadingTier === tier.tierKey ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Redirecting to Checkout...
                    </>
                  ) : (
                    <>
                      {tier.ctaText} <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
                <div className="text-center mt-2.5">
                  <span className="text-[11px] text-slate-400">
                    Full anti-cheat telemetry included
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* The Rating Gate Feature Spotlight */}
        <div className="glass-card rounded-2xl border border-surface-border p-8 sm:p-10 mb-20 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-96 h-96 bg-nexus-purple/10 blur-[100px] pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-nexus-purple/20 text-nexus-purpleGlow text-xs font-semibold mb-3">
                <Filter className="w-3.5 h-3.5" />
                <span>The Pre-Qualification Filter</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-4">
                How CodeQuest Rating Gating Protects Your Engineering Bandwidth
              </h2>
              <p className="text-slate-300 text-sm leading-relaxed mb-6">
                Most hiring challenges fail because recruiters receive thousands of incomplete,
                copy-pasted submissions. On CodeQuest, every candidate holds a verified Elo rating from
                solving real algorithmic problems and winning 1v1 live duels.
              </p>

              <div className="space-y-3.5 text-xs text-slate-300">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-dark/70 border border-surface-border">
                  <span className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 font-bold flex items-center justify-center shrink-0">
                    1200
                  </span>
                  <div>
                    <strong className="text-white block">Bronze Gate (Open Entry)</strong>
                    Best for junior internships, campus drives, and wide outreach.
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-dark/70 border border-surface-border">
                  <span className="w-8 h-8 rounded-lg bg-slate-400/20 text-slate-300 font-bold flex items-center justify-center shrink-0">
                    1450
                  </span>
                  <div>
                    <strong className="text-white block">Silver Gate (Top 35% Talent)</strong>
                    Targeted for Software Engineer I & II with solid data structure foundations.
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-dark/70 border border-surface-border">
                  <span className="w-8 h-8 rounded-lg bg-yellow-500/20 text-yellow-400 font-bold flex items-center justify-center shrink-0">
                    1650+
                  </span>
                  <div>
                    <strong className="text-white block">Gold Gate (Top 15% Senior Specialists)</strong>
                    Ideal for Senior, Staff, and High-Frequency Systems roles.
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-surface-border bg-surface-dark p-6 space-y-4">
              <div className="flex items-center justify-between pb-4 border-b border-surface-border">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-nexus-blue/20 flex items-center justify-center text-nexus-blue">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Automated Qualification Filter</h4>
                    <p className="text-xs text-slate-400">Example Recruiter Configuration</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400">
                  LIVE SIMULATION
                </span>
              </div>

              <div className="p-4 rounded-xl bg-surface-card border border-surface-border text-xs space-y-2">
                <div className="flex justify-between text-slate-400">
                  <span>Selected Minimum Rating:</span>
                  <span className="text-nexus-blue font-bold">1450 (Silver Rank)</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Expected Qualified Candidates:</span>
                  <span className="text-white font-bold">~380 Active Engineers</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Spam / Unqualified Filtered Out:</span>
                  <span className="text-emerald-400 font-bold">65% reduction</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-nexus-purple/10 border border-nexus-purple/30 text-xs text-slate-300 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-nexus-purpleGlow shrink-0 mt-0.5" />
                <span>
                  Candidates who fall below your threshold are encouraged to sharpen their skills in
                  the arena to reach qualification.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* FAQs */}
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-white text-center mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            <div className="p-5 rounded-xl bg-surface-card border border-surface-border text-xs sm:text-sm">
              <h4 className="font-bold text-white mb-1.5 flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-nexus-blue" />
                Can we include proprietary questions with custom test suites?
              </h4>
              <p className="text-slate-400 leading-relaxed">
                Yes! With the Pro Hackathon and Enterprise tiers, you can author your own private
                problem descriptions, starter code, hidden test cases, and custom time limits.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-surface-card border border-surface-border text-xs sm:text-sm">
              <h4 className="font-bold text-white mb-1.5 flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-nexus-blue" />
                How does anti-cheat and plagiarism detection work?
              </h4>
              <p className="text-slate-400 leading-relaxed">
                Our code runner tracks keystroke cadence, clipboard paste anomalies, tab switches,
                and AST code similarities across all submissions to flag collusion immediately.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-surface-card border border-surface-border text-xs sm:text-sm">
              <h4 className="font-bold text-white mb-1.5 flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-nexus-blue" />
                How quickly can we launch our first challenge?
              </h4>
              <p className="text-slate-400 leading-relaxed">
                In less than 5 minutes. Register as a Company, select your problems or use our
                curated tracks, set your rating gate, and publish your branded challenge URL.
              </p>
            </div>
          </div>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
