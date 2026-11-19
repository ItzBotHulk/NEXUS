"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  BookOpen,
  Search,
  SlidersHorizontal,
  Sparkles,
  CheckCircle2,
  Clock,
  Layers,
  Users,
  ArrowRight,
  Flame,
  Award,
  ChevronRight,
  Filter,
  X,
  Play,
  Swords,
  GraduationCap,
  RotateCcw,
} from "lucide-react";

interface StudyPlanCard {
  id: string;
  slug: string;
  title: string;
  shortDesc: string;
  goal: string;
  level: string;
  estimatedHours: number;
  coverIcon?: string;
  version: string;
  stagesCount: number;
  itemsCount: number;
  learnerCount: number;
  tags: string[];
  isEnrolled: boolean;
  enrollmentStatus?: string | null;
  isPrimary?: boolean;
  completedItems: number;
  progressPercent: number;
}

interface MyPlanResume {
  enrollmentId: string;
  status: string;
  isPrimary: boolean;
  weeklyGoal: number;
  progressPercent: number;
  completedItems: number;
  totalItems: number;
  plan: {
    id: string;
    slug: string;
    title: string;
    shortDesc: string;
    level: string;
    coverIcon?: string;
    tags: string[];
  };
  nextItem?: {
    id: string;
    title: string;
    type: string;
    problemSlug?: string;
    estimatedMins: number;
  } | null;
}

const GOAL_OPTIONS = [
  { value: "ALL", label: "All goals" },
  { value: "DSA_CORE", label: "DSA Core" },
  { value: "PLACEMENT_PREP", label: "Placement prep" },
  { value: "COMPETITIVE_PROGRAMMING", label: "Competitive programming" },
  { value: "SYSTEM_DESIGN", label: "System design" },
];

const LEVEL_OPTIONS = [
  { value: "ALL", label: "All levels" },
  { value: "BEGINNER", label: "Beginner" },
  { value: "INTERMEDIATE", label: "Intermediate" },
  { value: "ADVANCED", label: "Advanced" },
];

const STATUS_OPTIONS = [
  { value: "ALL", label: "All statuses" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "NOT_STARTED", label: "Not started" },
  { value: "COMPLETED", label: "Completed" },
];

export default function StudyPlansBrowsePage() {
  const { data: session } = useSession();
  const [plans, setPlans] = useState<StudyPlanCard[]>([]);
  const [myPlans, setMyPlans] = useState<MyPlanResume[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [goal, setGoal] = useState("ALL");
  const [level, setLevel] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Help Me Choose Wizard state
  const [showWizard, setShowWizard] = useState(false);
  const [wizardGoal, setWizardGoal] = useState("DSA_CORE");
  const [wizardLevel, setWizardLevel] = useState("BEGINNER");
  const [wizardTime, setWizardTime] = useState("5-10");
  const [wizardResult, setWizardResult] = useState<StudyPlanCard[] | null>(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";
  const userEmail = session?.user?.email || "";

  const fetchPlans = async () => {
    try {
      setLoading(true);
      setError(null);
      const headers: Record<string, string> = {};
      if (userEmail) headers["x-user-email"] = userEmail;

      const [resPlans, resMyPlans] = await Promise.all([
        fetch(`${API_URL}/api/study-plans`, { headers }),
        userEmail ? fetch(`${API_URL}/api/study-plans/user/my-plans`, { headers }) : Promise.resolve(null),
      ]);

      if (!resPlans.ok) throw new Error("Failed to fetch study plans");
      const plansData = await resPlans.json();
      setPlans(plansData);

      if (resMyPlans && resMyPlans.ok) {
        const myPlansData = await resMyPlans.json();
        setMyPlans(myPlansData);
      }
    } catch (err: any) {
      console.error("Error loading study plans:", err);
      setError(err.message || "Failed to load study plans");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, [userEmail]);

  // Primary active plan for "Continue learning" banner
  const activePlanResume = useMemo(() => {
    if (!myPlans.length) return null;
    return myPlans.find((p) => p.isPrimary && p.status === "ACTIVE") || myPlans.find((p) => p.status === "ACTIVE") || myPlans[0];
  }, [myPlans]);

  // Filtered plans list
  const filteredPlans = useMemo(() => {
    return plans.filter((plan) => {
      if (goal !== "ALL" && plan.goal !== goal) return false;
      if (level !== "ALL" && plan.level !== level) return false;
      if (statusFilter === "IN_PROGRESS" && (!plan.isEnrolled || plan.progressPercent === 100)) return false;
      if (statusFilter === "NOT_STARTED" && plan.isEnrolled) return false;
      if (statusFilter === "COMPLETED" && (!plan.isEnrolled || plan.progressPercent < 100)) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchesTitle = plan.title.toLowerCase().includes(q);
        const matchesDesc = plan.shortDesc.toLowerCase().includes(q);
        const matchesTag = plan.tags.some((t) => t.toLowerCase().includes(q));
        if (!matchesTitle && !matchesDesc && !matchesTag) return false;
      }
      return true;
    });
  }, [plans, goal, level, statusFilter, search]);

  // Rule-based recommendation algorithm
  const handleWizardSubmit = () => {
    const scored = plans.map((p) => {
      let score = 0;
      if (p.goal === wizardGoal) score += 40;
      if (p.level === wizardLevel) score += 30;
      if (wizardTime === "3-5" && p.estimatedHours <= 20) score += 20;
      if (wizardTime === "5-10" && p.estimatedHours > 20 && p.estimatedHours <= 40) score += 20;
      if (wizardTime === "10+" && p.estimatedHours > 40) score += 20;
      return { plan: p, score };
    });

    scored.sort((a, b) => b.score - a.score);
    const recommendations = scored.slice(0, 2).map((s) => s.plan);
    setWizardResult(recommendations.length > 0 ? recommendations : plans.slice(0, 1));
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* 1. Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1E2638] pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-[#EEF1F5]">Study plans</h1>
            <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-cyan-950/70 border border-cyan-800/50 text-cyan-400">
              Curated Roadmaps
            </span>
          </div>
          <p className="text-xs text-[#9EABC0] mt-1 max-w-2xl">
            Step-by-step algorithmic mastery. Progress through contiguous memory, sliding windows, and trees with auto-verified problem submissions and topic duels.
          </p>
        </div>

        <button
          onClick={() => {
            setShowWizard(true);
            setWizardResult(null);
          }}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 text-xs font-semibold transition-colors shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Help me choose</span>
        </button>
      </div>

      {/* 2. "Continue Learning" Hero Card (if enrolled in any plan) */}
      {activePlanResume && (
        <div className="rounded-xl border border-cyan-500/30 bg-gradient-to-r from-cyan-950/30 via-[#121824] to-[#0E131F] p-5 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-cyan-900/60 text-cyan-300 border border-cyan-700/50">
                  Continue Learning
                </span>
                <span className="text-xs text-slate-400">
                  {activePlanResume.completedItems} of {activePlanResume.totalItems} steps completed
                </span>
              </div>
              <h2 className="text-base font-bold text-[#EEF1F5] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>{activePlanResume.plan.title}</span>
              </h2>
              {activePlanResume.nextItem && (
                <div className="flex items-center gap-2 text-xs text-[#9EABC0]">
                  <span className="text-slate-400">Next milestone:</span>
                  <span className="font-medium text-[#EEF1F5]">{activePlanResume.nextItem.title}</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] bg-[#1E2638] text-slate-300 font-mono">
                    {activePlanResume.nextItem.type}
                  </span>
                  <span className="text-slate-400">• ~{activePlanResume.nextItem.estimatedMins}m</span>
                </div>
              )}

              {/* Progress Bar */}
              <div className="w-full max-w-md pt-1">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1">
                  <span>Overall progress</span>
                  <span className="text-cyan-400 font-semibold">{activePlanResume.progressPercent}%</span>
                </div>
                <div className="w-full h-2 bg-[#181C26] rounded-full overflow-hidden border border-[#1E2638]">
                  <div
                    className="h-full bg-cyan-500 transition-all duration-500 rounded-full"
                    style={{ width: `${Math.max(activePlanResume.progressPercent, 4)}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Link
                href={`/study-plans/${activePlanResume.plan.slug}`}
                className="px-3.5 py-2 rounded-lg bg-[#181C26] hover:bg-[#1E2638] border border-[#1E2638] text-xs font-medium text-[#EEF1F5] transition-colors"
              >
                View Roadmap
              </Link>
              {activePlanResume.nextItem ? (
                <Link
                  href={`/study-plans/${activePlanResume.plan.slug}/learn/${activePlanResume.nextItem.id}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition-colors shadow-sm"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Resume Next Step</span>
                </Link>
              ) : (
                <Link
                  href={`/study-plans/${activePlanResume.plan.slug}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition-colors shadow-sm"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Review Completed Plan</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. Filter & Search Toolbar */}
      <div className="space-y-3 bg-[#0E131F] border border-[#1E2638] rounded-xl p-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search roadmaps by title, algorithms, or tags..."
              className="w-full bg-[#12161F] border border-[#1E2638] focus:border-cyan-500/60 rounded-lg pl-9 pr-8 py-2 text-xs text-[#EEF1F5] placeholder-slate-500 focus:outline-none transition-colors"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Level Filter Dropdown */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-slate-400 flex items-center gap-1">
              <Filter className="w-3 h-3" /> Level:
            </span>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="bg-[#12161F] border border-[#1E2638] text-xs text-[#EEF1F5] rounded-lg px-2.5 py-2 focus:outline-none focus:border-cyan-500"
            >
              {LEVEL_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter Dropdown */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-slate-400">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-[#12161F] border border-[#1E2638] text-xs text-[#EEF1F5] rounded-lg px-2.5 py-2 focus:outline-none focus:border-cyan-500"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Goal Segment Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-[#181C26] scrollbar-none">
          {GOAL_OPTIONS.map((g) => {
            const isSelected = goal === g.value;
            return (
              <button
                key={g.value}
                onClick={() => setGoal(g.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  isSelected
                    ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/40"
                    : "bg-[#12161F] text-slate-400 hover:text-[#EEF1F5] border border-transparent"
                }`}
              >
                {g.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Roadmaps Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 rounded-xl bg-[#0E131F] border border-[#1E2638] animate-pulse p-5 space-y-4">
              <div className="w-12 h-12 bg-[#181C26] rounded-lg" />
              <div className="h-4 w-3/4 bg-[#181C26] rounded" />
              <div className="h-3 w-full bg-[#181C26] rounded" />
              <div className="h-3 w-1/2 bg-[#181C26] rounded" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="p-8 text-center rounded-xl bg-[#0E131F] border border-rose-900/40 text-rose-300 space-y-3">
          <p className="text-sm font-semibold">{error}</p>
          <button
            onClick={fetchPlans}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-950/60 hover:bg-rose-900 text-xs rounded-lg transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      ) : filteredPlans.length === 0 ? (
        <div className="p-12 text-center rounded-xl bg-[#0E131F] border border-[#1E2638] space-y-3">
          <BookOpen className="w-8 h-8 text-slate-500 mx-auto" />
          <h3 className="text-sm font-semibold text-[#EEF1F5]">No matching study plans found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Try adjusting your search criteria or resetting filters to browse available curriculum roadmaps.
          </p>
          <button
            onClick={() => {
              setSearch("");
              setGoal("ALL");
              setLevel("ALL");
              setStatusFilter("ALL");
            }}
            className="px-3.5 py-1.5 rounded-lg bg-[#181C26] hover:bg-[#1E2638] text-xs text-cyan-400 border border-[#1E2638] transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPlans.map((plan) => {
            const isCompleted = plan.isEnrolled && plan.progressPercent === 100;

            return (
              <div
                key={plan.id}
                className="flex flex-col justify-between rounded-xl bg-[#0E131F] hover:bg-[#111724] border border-[#1E2638] hover:border-cyan-500/40 transition-all p-5 shadow-sm group"
              >
                <div className="space-y-3.5">
                  {/* Top Bar with Icon & Level */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-10 h-10 rounded-lg bg-cyan-950/60 border border-cyan-800/40 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap justify-end">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#181C26] text-slate-300 border border-[#1E2638]">
                        {plan.level}
                      </span>
                      {plan.isEnrolled && (
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                            isCompleted
                              ? "bg-emerald-950/60 text-emerald-300 border-emerald-800/50"
                              : "bg-cyan-950/60 text-cyan-300 border-cyan-800/50"
                          }`}
                        >
                          {isCompleted ? "Completed" : "Enrolled"}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Description */}
                  <div>
                    <h3 className="text-sm font-bold text-[#EEF1F5] group-hover:text-cyan-400 transition-colors line-clamp-1">
                      {plan.title}
                    </h3>
                    <p className="text-xs text-[#9EABC0] mt-1.5 line-clamp-2 leading-relaxed">
                      {plan.shortDesc}
                    </p>
                  </div>

                  {/* Roadmap Metrics Row */}
                  <div className="grid grid-cols-3 gap-2 py-2 border-y border-[#181C26] text-[11px] font-mono text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      <span>{plan.estimatedHours}h</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-slate-500" />
                      <span>{plan.stagesCount} stages</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-slate-500" />
                      <span>{plan.itemsCount} steps</span>
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {plan.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded text-[10px] bg-[#12161F] text-slate-400 border border-[#1E2638]"
                      >
                        {tag}
                      </span>
                    ))}
                    {plan.tags.length > 3 && (
                      <span className="text-[10px] text-slate-500">+{plan.tags.length - 3}</span>
                    )}
                  </div>
                </div>

                {/* Footer Action Bar */}
                <div className="pt-4 mt-4 border-t border-[#181C26]">
                  {plan.isEnrolled ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-slate-400">Progress</span>
                        <span className="text-cyan-400 font-bold">{plan.progressPercent}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-[#181C26] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-cyan-500 rounded-full"
                          style={{ width: `${Math.max(plan.progressPercent, 4)}%` }}
                        />
                      </div>
                      <Link
                        href={`/study-plans/${plan.slug}`}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition-colors mt-2"
                      >
                        <span>Continue Roadmap</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3">
                      {plan.learnerCount > 0 ? (
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                          <Users className="w-3.5 h-3.5 text-slate-500" />
                          <span>{plan.learnerCount} learners</span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-500 font-mono">Curated track</span>
                      )}

                      <Link
                        href={`/study-plans/${plan.slug}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#181C26] hover:bg-cyan-600 hover:text-white border border-[#1E2638] text-xs font-semibold text-cyan-400 transition-colors"
                      >
                        <span>Start Plan</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 5. "Help Me Choose" Rule-Based Wizard Modal */}
      {showWizard && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#0E131F] border border-[#1E2638] rounded-2xl w-full max-w-lg p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#1E2638] pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-[#EEF1F5]">Help me choose a roadmap</h3>
              </div>
              <button
                onClick={() => setShowWizard(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!wizardResult ? (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-[#EEF1F5] block mb-1.5">
                    1. What is your primary learning goal?
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: "DSA_CORE", label: "DSA Foundations", desc: "Core arrays, pointers, search" },
                      { id: "PLACEMENT_PREP", label: "Placement Prep", desc: "Interview high-frequency patterns" },
                      { id: "COMPETITIVE_PROGRAMMING", label: "Code Combat", desc: "Speed and 1v1 duel tactics" },
                      { id: "SYSTEM_DESIGN", label: "System Design", desc: "Architectural concepts" },
                    ].map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setWizardGoal(g.id)}
                        className={`p-3 rounded-lg text-left text-xs border transition-colors ${
                          wizardGoal === g.id
                            ? "bg-cyan-950/60 border-cyan-500 text-cyan-300"
                            : "bg-[#12161F] border-[#1E2638] text-slate-300 hover:border-slate-600"
                        }`}
                      >
                        <div className="font-bold">{g.label}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{g.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#EEF1F5] block mb-1.5">
                    2. What is your current programming confidence level?
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {["BEGINNER", "INTERMEDIATE", "ADVANCED"].map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setWizardLevel(lvl)}
                        className={`py-2 px-3 rounded-lg text-center text-xs font-semibold border transition-colors ${
                          wizardLevel === lvl
                            ? "bg-cyan-950/60 border-cyan-500 text-cyan-300"
                            : "bg-[#12161F] border-[#1E2638] text-slate-300 hover:border-slate-600"
                        }`}
                      >
                        {lvl.charAt(0) + lvl.slice(1).toLowerCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#EEF1F5] block mb-1.5">
                    3. How much time can you dedicate per week?
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: "3-5", label: "3–5 Hours", desc: "Steady pace" },
                      { id: "5-10", label: "5–10 Hours", desc: "Recommended" },
                      { id: "10+", label: "10+ Hours", desc: "Accelerated" },
                    ].map((tm) => (
                      <button
                        key={tm.id}
                        type="button"
                        onClick={() => setWizardTime(tm.id)}
                        className={`p-2 rounded-lg text-center text-xs border transition-colors ${
                          wizardTime === tm.id
                            ? "bg-cyan-950/60 border-cyan-500 text-cyan-300"
                            : "bg-[#12161F] border-[#1E2638] text-slate-300 hover:border-slate-600"
                        }`}
                      >
                        <div className="font-bold">{tm.label}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{tm.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowWizard(false)}
                    className="px-4 py-2 rounded-lg bg-[#181C26] hover:bg-[#1E2638] text-xs text-slate-300 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleWizardSubmit}
                    className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition-colors"
                  >
                    View Recommendations
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="text-xs text-slate-300">
                  Based on your goal ({wizardGoal.replace("_", " ")}), {wizardLevel.toLowerCase()} level, and {wizardTime} hrs/week, we recommend:
                </div>

                <div className="space-y-3">
                  {wizardResult.map((rec) => (
                    <div
                      key={rec.id}
                      className="p-4 rounded-xl bg-[#12161F] border border-cyan-500/40 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-[#EEF1F5]">{rec.title}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-950/80 text-cyan-300 border border-cyan-800">
                          {rec.estimatedHours}h
                        </span>
                      </div>
                      <p className="text-xs text-[#9EABC0] line-clamp-2">{rec.shortDesc}</p>
                      <div className="pt-2 flex items-center justify-between">
                        <span className="text-[11px] text-slate-400 font-mono">
                          {rec.stagesCount} stages • {rec.itemsCount} steps
                        </span>
                        <Link
                          href={`/study-plans/${rec.slug}`}
                          onClick={() => setShowWizard(false)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition-colors"
                        >
                          <span>Explore Roadmap</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2 flex justify-between">
                  <button
                    type="button"
                    onClick={() => setWizardResult(null)}
                    className="px-3 py-1.5 rounded-lg bg-[#181C26] text-xs text-slate-400 hover:text-white"
                  >
                    ← Back to questions
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowWizard(false)}
                    className="px-4 py-1.5 rounded-lg bg-[#181C26] hover:bg-[#1E2638] text-xs text-slate-300"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
