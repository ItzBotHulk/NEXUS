"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Trophy,
  ShieldCheck,
  Clock,
  ArrowRight,
  AlertCircle,
  Building2,
  IndianRupee,
  Briefcase,
  MapPin,
  CheckCircle2,
  ArrowLeft,
  Sparkles,
  Code2,
  Check,
} from "lucide-react";
import { LandingNavbar } from "@/components/landing/Navbar";

interface Problem {
  id: string;
  title: string;
  difficulty: string;
  category: string;
}

export default function CreateChallengePage() {
  const router = useRouter();
  const { data: session, status } = useSession();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [jobRole, setJobRole] = useState("");
  const [salaryRange, setSalaryRange] = useState("₹18,00,000 - ₹28,00,000");
  const [location, setLocation] = useState("Remote");
  const [minRatingRequired, setMinRatingRequired] = useState(1450); // Default Silver Gate
  const [durationMinutes, setDurationMinutes] = useState(90);
  const [prizePool, setPrizePool] = useState("₹75,000 Signing Bonus + Direct Final Round");

  const [availableProblems, setAvailableProblems] = useState<Problem[]>([]);
  const [selectedProblemIds, setSelectedProblemIds] = useState<string[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status === "authenticated" && (session?.user as { role?: string })?.role !== "COMPANY") {
      router.push("/dashboard");
      return;
    }

    fetchProblems();
  }, [status, session]);

  const fetchProblems = async () => {
    try {
      const res = await fetch("/api/problems");
      if (res.ok) {
        const data = await res.json();
        setAvailableProblems(data);
        // Pre-select first 2 problems by default
        if (data.length > 0) {
          setSelectedProblemIds(data.slice(0, 2).map((p: Problem) => p.id));
        }
      }
    } catch (e) {
      console.error("Failed to load problems", e);
    }
  };

  const toggleProblem = (id: string) => {
    if (selectedProblemIds.includes(id)) {
      setSelectedProblemIds(selectedProblemIds.filter((p) => p !== id));
    } else {
      setSelectedProblemIds([...selectedProblemIds, id]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim() || !description.trim()) {
      setError("Please complete the challenge title and description.");
      return;
    }

    if (selectedProblemIds.length === 0) {
      setError("Please select at least one problem for the coding challenge.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/company/challenges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          jobRole,
          salaryRange,
          location,
          minRatingRequired,
          durationMinutes,
          problemIds: selectedProblemIds,
          prizePool,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.needsUpgrade) {
          setError(
            "You have used your challenge credits. Please visit our pricing page to acquire a challenge pass."
          );
        } else {
          setError(data.error || "Failed to create challenge");
        }
        setLoading(false);
        return;
      }

      router.push("/company/dashboard");
    } catch {
      setError("An unexpected error occurred while publishing the challenge.");
      setLoading(false);
    }
  };

  const ratingTiers = [
    {
      rating: 1200,
      label: "Bronze (1200+)",
      sub: "Open Entry: Campus & Junior Devs",
      color: "border-amber-500/40 text-amber-400",
    },
    {
      rating: 1450,
      label: "Silver (1450+)",
      sub: "Top 35%: Core Software Engineers",
      color: "border-slate-400/40 text-slate-300",
    },
    {
      rating: 1650,
      label: "Gold (1650+)",
      sub: "Top 15%: Senior & Lead Problem Solvers",
      color: "border-yellow-500/40 text-yellow-400",
    },
    {
      rating: 1850,
      label: "Diamond (1850+)",
      sub: "Top 5%: Elite Algorithm Specialists",
      color: "border-cyan-400/40 text-cyan-400",
    },
  ];

  return (
    <div className="min-h-screen bg-background text-slate-100 selection:bg-nexus-purple selection:text-white">
      <LandingNavbar />

      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <Link
          href="/company/dashboard"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Company Dashboard
        </Link>

        <div className="glass-card rounded-2xl border border-surface-border p-6 sm:p-10 shadow-2xl relative overflow-hidden bg-surface-card">
          <div className="absolute right-0 top-0 w-80 h-80 bg-nexus-blue/15 blur-[120px] pointer-events-none" />

          <div className="mb-8 border-b border-surface-border pb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-nexus-blue/10 border border-nexus-blue/30 text-xs font-semibold text-nexus-blue mb-3">
              <Trophy className="w-3.5 h-3.5" />
              <span>Host Branded Hiring Competition</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Create a Rated Coding Challenge
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Configure your hiring benchmark, set the minimum rating gate, and curate algorithmic
              problems.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
              {error.includes("pricing") && (
                <Link
                  href="/company/pricing"
                  className="text-xs font-bold text-nexus-blue underline shrink-0"
                >
                  View Plans
                </Link>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Challenge Title Card */}
            <div className="p-5 rounded-2xl bg-[#0C0F17] border border-surface-border shadow-inner">
              <label className="block text-xs font-bold uppercase text-white mb-2 tracking-wide">
                Challenge Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Stripe Backend Architecture & Algorithms Challenge 2026"
                className="w-full px-4 py-3 rounded-xl bg-[#141824] border border-surface-border text-white text-sm font-medium placeholder:text-slate-500 focus:outline-none focus:border-nexus-blue focus:ring-1 focus:ring-nexus-blue transition-all"
              />
              <p className="text-[11px] text-slate-400 mt-1.5">
                This title will appear prominently on the developer Opportunities feed and leaderboard.
              </p>
            </div>

            {/* Role & Compensation */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-white mb-1.5">
                  Target Job Role
                </label>
                <div className="relative">
                  <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                  <input
                    type="text"
                    value={jobRole}
                    onChange={(e) => setJobRole(e.target.value)}
                    placeholder="e.g. Senior Backend Engineer"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#0C0F17] border border-surface-border text-white text-sm font-medium placeholder:text-slate-500 focus:outline-none focus:border-nexus-blue transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-white mb-1.5">
                  Compensation / Salary
                </label>
                <div className="relative">
                  <IndianRupee className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                  <input
                    type="text"
                    value={salaryRange}
                    onChange={(e) => setSalaryRange(e.target.value)}
                    placeholder="₹18,00,000 - ₹28,00,000"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#0C0F17] border border-surface-border text-white text-sm font-medium placeholder:text-slate-500 focus:outline-none focus:border-nexus-blue transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-white mb-1.5">
                  Location
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Remote / San Francisco"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#0C0F17] border border-surface-border text-white text-sm font-medium placeholder:text-slate-500 focus:outline-none focus:border-nexus-blue transition-all"
                  />
                </div>
              </div>
            </div>

            {/* THE RATING QUALIFICATION GATE */}
            <div className="p-5 rounded-2xl bg-[#0C0F17] border border-surface-border">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Candidate Minimum Rating Gate ("The Catch")
                </label>
                <span className="text-xs font-mono font-bold text-nexus-blue">
                  Selected Gate: {minRatingRequired}+ Rating
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-4">
                Only engineers who have proven their algorithmic skill above this threshold in
                CodeQuest arena battles can register. Prevents spam and saves 40+ recruiting hours.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {ratingTiers.map((tier) => (
                  <button
                    key={tier.rating}
                    type="button"
                    onClick={() => setMinRatingRequired(tier.rating)}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      minRatingRequired === tier.rating
                        ? "bg-nexus-blue/20 border-nexus-blue shadow-[0_0_20px_rgba(59,130,246,0.3)] text-white"
                        : "bg-[#141824] border-surface-border hover:border-slate-400 text-white"
                    }`}
                  >
                    <div className="text-xs font-bold text-white mb-0.5">{tier.label}</div>
                    <div className="text-[11px] text-slate-400 leading-tight">{tier.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Duration & Prize Pool (Picklists & inputs) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-white mb-1.5">
                  Test Duration (Picklist)
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5 pointer-events-none" />
                  <select
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#0C0F17] border border-surface-border text-white text-sm font-medium focus:outline-none focus:border-nexus-blue transition-all cursor-pointer"
                  >
                    <option value={45} className="bg-[#0C0F17] text-white py-2">
                      45 Minutes (Quick screening)
                    </option>
                    <option value={60} className="bg-[#0C0F17] text-white py-2">
                      60 Minutes (Standard interview length)
                    </option>
                    <option value={90} className="bg-[#0C0F17] text-white py-2">
                      90 Minutes (Recommended: 2 problems)
                    </option>
                    <option value={120} className="bg-[#0C0F17] text-white py-2">
                      120 Minutes (Deep algorithmic hackathon)
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-white mb-1.5">
                  Prize Pool / Candidate Perk
                </label>
                <input
                  type="text"
                  value={prizePool}
                  onChange={(e) => setPrizePool(e.target.value)}
                  placeholder="e.g. ₹50,000 Signing Bonus + Direct Interview"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#0C0F17] border border-surface-border text-white text-sm font-medium placeholder:text-slate-500 focus:outline-none focus:border-nexus-blue transition-all"
                />
              </div>
            </div>

            {/* Textarea: Challenge Overview & Instructions */}
            <div className="p-5 rounded-2xl bg-[#0C0F17] border border-surface-border shadow-inner">
              <label className="block text-xs font-bold uppercase text-white mb-2 tracking-wide">
                Challenge Overview & Candidate Instructions *
              </label>
              <textarea
                required
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your engineering team, what technologies you use, expectations, and what top performers can expect after completing this challenge..."
                className="w-full p-4 rounded-xl bg-[#141824] border border-surface-border text-white text-sm font-normal placeholder:text-slate-500 focus:outline-none focus:border-nexus-blue focus:ring-1 focus:ring-nexus-blue transition-all leading-relaxed"
              />
              <p className="text-[11px] text-slate-400 mt-1.5">
                Provide clear evaluation criteria and instructions for candidates.
              </p>
            </div>

            {/* Problem Selection Picklist */}
            <div className="p-5 rounded-2xl bg-[#0C0F17] border border-surface-border">
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-bold text-white flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-nexus-purpleGlow" />
                  Select Algorithmic Problems ({selectedProblemIds.length} Selected)
                </label>
                <span className="text-xs text-slate-300 font-medium">
                  Click to select problems
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-1">
                {availableProblems.map((prob) => {
                  const isChecked = selectedProblemIds.includes(prob.id);
                  return (
                    <div
                      key={prob.id}
                      onClick={() => toggleProblem(prob.id)}
                      className={`p-3.5 rounded-xl border cursor-pointer flex items-center justify-between transition-all ${
                        isChecked
                          ? "bg-nexus-purple/20 border-nexus-purple text-white shadow-glow-purple"
                          : "bg-[#141824] border-surface-border text-white hover:border-slate-400 hover:bg-[#1A2030]"
                      }`}
                    >
                      <div className="truncate pr-3">
                        <div className="text-sm font-bold text-white truncate flex items-center gap-2">
                          {isChecked && <Check className="w-3.5 h-3.5 text-nexus-purpleGlow shrink-0" />}
                          {prob.title}
                        </div>
                        <div className="text-xs text-slate-300 mt-0.5">{prob.category}</div>
                      </div>
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-md shrink-0 ${
                          prob.difficulty === "HARD"
                            ? "bg-rose-500/25 text-rose-300 border border-rose-500/40"
                            : prob.difficulty === "MEDIUM"
                            ? "bg-amber-500/25 text-amber-300 border border-amber-500/40"
                            : "bg-emerald-500/25 text-emerald-300 border border-emerald-500/40"
                        }`}
                      >
                        {prob.difficulty}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-nexus-blue to-nexus-purple hover:opacity-95 shadow-glow-purple transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                "Publishing Challenge..."
              ) : (
                <>
                  Publish Rated Challenge <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
