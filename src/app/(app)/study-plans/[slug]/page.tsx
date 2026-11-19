"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  BookOpen,
  CheckCircle2,
  Lock,
  Play,
  Clock,
  Layers,
  Users,
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Flame,
  Award,
  Sparkles,
  Swords,
  MessageSquare,
  FileText,
  Code2,
  HelpCircle,
  CheckSquare,
  ExternalLink,
  PauseCircle,
  Trash2,
  Share2,
  GraduationCap,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";

interface PlanItem {
  id: string;
  stableId: string;
  type: string;
  title: string;
  estimatedMins: number;
  problemSlug?: string | null;
  url?: string | null;
  contentJson?: string | null;
  checkpointRule?: string | null;
  order: number;
}

interface PlanStage {
  id: string;
  title: string;
  description?: string | null;
  order: number;
  items: PlanItem[];
}

interface StudyPlanDetail {
  id: string;
  slug: string;
  title: string;
  shortDesc: string;
  goal: string;
  level: string;
  estimatedHours: number;
  coverIcon?: string | null;
  version: string;
  tags: string[];
  stages: PlanStage[];
  communityLinks: Array<{
    community: {
      id: string;
      name: string;
      slug: string;
      icon?: string | null;
    };
  }>;
  badges: Array<{
    id: string;
    title: string;
    description: string;
    icon: string;
    xpAward: number;
  }>;
  learnerCount: number;
  isEnrolled: boolean;
  enrollment?: {
    id: string;
    status: string;
    isPrimary: boolean;
    weeklyGoal: number;
    startedAt: string;
    completedAt?: string | null;
    progressPercent: number;
    completedCount: number;
    totalItems: number;
  } | null;
  progressMap: Record<string, { status: string; score?: number; notes?: string }>;
}

export default function StudyPlanOverviewPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const router = useRouter();
  const { data: session } = useSession();

  const [plan, setPlan] = useState<StudyPlanDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [enrolling, setEnrolling] = useState(false);
  const [expandedStages, setExpandedStages] = useState<Record<string, boolean>>({});

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";
  const userEmail = session?.user?.email || "";

  const fetchPlanDetail = async () => {
    try {
      setLoading(true);
      setError(null);
      const headers: Record<string, string> = {};
      if (userEmail) headers["x-user-email"] = userEmail;

      const res = await fetch(`${API_URL}/api/study-plans/${slug}`, { headers });
      if (!res.ok) {
        if (res.status === 404) throw new Error("Study plan not found");
        throw new Error("Failed to load study plan");
      }
      const data = await res.json();
      setPlan(data);

      // Default expand stage 1 and whichever stage is in progress
      const expandMap: Record<string, boolean> = {};
      data.stages.forEach((st: PlanStage, idx: number) => {
        if (idx === 0) expandMap[st.id] = true;
      });
      setExpandedStages(expandMap);
    } catch (err: any) {
      console.error("Error loading plan detail:", err);
      setError(err.message || "Failed to load study plan");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (slug) fetchPlanDetail();
  }, [slug, userEmail]);

  const handleEnroll = async () => {
    try {
      setEnrolling(true);
      const res = await fetch(`${API_URL}/api/study-plans/${slug}/enroll`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(userEmail ? { "x-user-email": userEmail } : {}),
        },
        body: JSON.stringify({ weeklyGoal: 5, isPrimary: true }),
      });

      if (!res.ok) throw new Error("Enrollment failed");
      await fetchPlanDetail();
    } catch (err: any) {
      alert(err.message || "Could not enroll in plan");
    } finally {
      setEnrolling(false);
    }
  };

  const handlePause = async () => {
    try {
      const res = await fetch(`${API_URL}/api/study-plans/${slug}/pause`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(userEmail ? { "x-user-email": userEmail } : {}),
        },
      });
      if (res.ok) await fetchPlanDetail();
    } catch (err) {
      console.error("Error pausing plan:", err);
    }
  };

  const handleLeave = async () => {
    if (!confirm("Are you sure you want to leave this study plan? Your completed progress will be preserved.")) return;
    try {
      const res = await fetch(`${API_URL}/api/study-plans/${slug}/leave`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(userEmail ? { "x-user-email": userEmail } : {}),
        },
      });
      if (res.ok) await fetchPlanDetail();
    } catch (err) {
      console.error("Error leaving plan:", err);
    }
  };

  const toggleStage = (stageId: string) => {
    setExpandedStages((prev) => ({ ...prev, [stageId]: !prev[stageId] }));
  };

  // Find exact next item to resume
  const nextItemToResume = useMemo(() => {
    if (!plan) return null;
    const allItems = plan.stages.flatMap((st) => st.items);
    return allItems.find((it) => plan.progressMap[it.id]?.status !== "DONE") || allItems[0] || null;
  }, [plan]);

  const getItemTypeIcon = (type: string) => {
    switch (type) {
      case "READING":
        return <FileText className="w-3.5 h-3.5 text-cyan-400" />;
      case "PROBLEM":
        return <Code2 className="w-3.5 h-3.5 text-amber-400" />;
      case "QUIZ":
        return <HelpCircle className="w-3.5 h-3.5 text-purple-400" />;
      case "CHECKPOINT":
        return <Swords className="w-3.5 h-3.5 text-rose-400" />;
      case "TASK":
        return <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />;
      default:
        return <ExternalLink className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto py-8 animate-pulse">
        <div className="h-4 w-32 bg-[#181C26] rounded" />
        <div className="h-44 bg-[#0E131F] rounded-xl border border-[#1E2638]" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-96 bg-[#0E131F] rounded-xl border border-[#1E2638]" />
          <div className="h-96 bg-[#0E131F] rounded-xl border border-[#1E2638]" />
        </div>
      </div>
    );
  }

  if (error || !plan) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-rose-950/60 border border-rose-800/50 flex items-center justify-center text-rose-400 mx-auto">
          <BookOpen className="w-6 h-6" />
        </div>
        <h2 className="text-base font-bold text-[#EEF1F5]">{error || "Study plan not found"}</h2>
        <p className="text-xs text-slate-400">
          The requested study plan could not be loaded. It may have been archived or unpublished.
        </p>
        <Link
          href="/study-plans"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#181C26] hover:bg-[#1E2638] text-xs font-semibold text-cyan-400 border border-[#1E2638] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Study Plans
        </Link>
      </div>
    );
  }

  const communityLink = plan.communityLinks[0]?.community;
  const isCompleted = plan.isEnrolled && plan.enrollment?.progressPercent === 100;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* 1. Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Link href="/study-plans" className="hover:text-cyan-400 transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3 h-3" /> Study plans
        </Link>
        <span>/</span>
        <span className="text-[#EEF1F5] font-medium truncate">{plan.title}</span>
      </div>

      {/* 2. Hero Overview Card */}
      <div className="rounded-xl border border-[#1E2638] bg-[#0E131F] p-6 lg:p-8 space-y-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded text-[11px] font-mono bg-cyan-950/80 text-cyan-300 border border-cyan-800/50">
                {plan.goal.replace("_", " ")}
              </span>
              <span className="px-2.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-[#181C26] text-slate-300 border border-[#1E2638]">
                {plan.level}
              </span>
              <span className="px-2.5 py-0.5 rounded text-[10px] font-mono bg-[#181C26] text-slate-400 border border-[#1E2638]">
                v{plan.version}
              </span>
              {plan.isEnrolled && (
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                    isCompleted
                      ? "bg-emerald-950/80 text-emerald-300 border-emerald-800"
                      : "bg-cyan-950/80 text-cyan-300 border-cyan-800"
                  }`}
                >
                  {isCompleted ? "Completed" : "Enrolled"}
                </span>
              )}
            </div>

            <h1 className="text-xl lg:text-2xl font-bold tracking-tight text-[#EEF1F5]">{plan.title}</h1>
            <p className="text-xs lg:text-sm text-[#9EABC0] leading-relaxed">{plan.shortDesc}</p>

            {/* Quick Metrics */}
            <div className="flex items-center gap-5 pt-2 text-xs font-mono text-slate-400">
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-slate-500" />
                <span>{plan.estimatedHours} Total Hours</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-slate-500" />
                <span>{plan.stages.length} Stages</span>
              </div>
              <div className="flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4 text-slate-500" />
                <span>{plan.stages.reduce((acc, s) => acc + s.items.length, 0)} Learning Steps</span>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch gap-3 shrink-0">
            {plan.isEnrolled ? (
              <>
                {nextItemToResume && (
                  <Link
                    href={`/study-plans/${plan.slug}/learn/${nextItemToResume.id}`}
                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs transition-colors shadow-sm"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Continue Roadmap</span>
                  </Link>
                )}

                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePause}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#181C26] hover:bg-[#1E2638] text-slate-300 text-xs border border-[#1E2638] transition-colors"
                  >
                    <PauseCircle className="w-3.5 h-3.5" />
                    <span>Pause</span>
                  </button>
                  <button
                    onClick={handleLeave}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#181C26] hover:bg-rose-950 hover:text-rose-300 text-slate-400 text-xs border border-[#1E2638] transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Leave</span>
                  </button>
                </div>
              </>
            ) : (
              <button
                onClick={handleEnroll}
                disabled={enrolling}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs transition-colors shadow-sm disabled:opacity-50"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{enrolling ? "Enrolling..." : "Start This Roadmap"}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 3. Main Grid: Roadmap Pathway on Left, Community/Progress on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Visual Roadmap Stages & Items */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#EEF1F5] flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>Roadmap Curriculum</span>
            </h2>
            <span className="text-xs text-slate-400 font-mono">
              {plan.stages.length} ordered modules
            </span>
          </div>

          <div className="space-y-4">
            {plan.stages.map((stage, sIndex) => {
              const isExpanded = expandedStages[stage.id] ?? false;
              const totalItems = stage.items.length;
              const stageDoneCount = stage.items.filter(
                (it) => plan.progressMap[it.id]?.status === "DONE"
              ).length;
              const stageDone = totalItems > 0 && stageDoneCount === totalItems;
              const stageInProgress = stageDoneCount > 0 && stageDoneCount < totalItems;

              return (
                <div
                  key={stage.id}
                  className="rounded-xl bg-[#0E131F] border border-[#1E2638] overflow-hidden transition-all shadow-sm"
                >
                  {/* Stage Header */}
                  <div
                    onClick={() => toggleStage(stage.id)}
                    className="p-4 flex items-center justify-between cursor-pointer hover:bg-[#12161F] transition-colors select-none"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-mono font-bold shrink-0 border ${
                          stageDone
                            ? "bg-emerald-950 text-emerald-400 border-emerald-800"
                            : stageInProgress
                            ? "bg-cyan-950 text-cyan-400 border-cyan-800"
                            : "bg-[#181C26] text-slate-400 border-[#1E2638]"
                        }`}
                      >
                        {stageDone ? <CheckCircle2 className="w-4 h-4" /> : sIndex + 1}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-xs font-bold text-[#EEF1F5]">{stage.title}</h3>
                          <span
                            className={`px-1.5 py-0.2 rounded text-[10px] font-mono border ${
                              stageDone
                                ? "bg-emerald-950/60 text-emerald-300 border-emerald-800"
                                : stageInProgress
                                ? "bg-cyan-950/60 text-cyan-300 border-cyan-800"
                                : "bg-[#181C26] text-slate-400 border-[#1E2638]"
                            }`}
                          >
                            {stageDone ? "DONE" : stageInProgress ? "IN PROGRESS" : "AVAILABLE"}
                          </span>
                        </div>
                        {stage.description && (
                          <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                            {stage.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-[11px] font-mono text-slate-400">
                        {stageDoneCount}/{totalItems}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 transition-transform ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      />
                    </div>
                  </div>

                  {/* Stage Items Accordion Body */}
                  {isExpanded && (
                    <div className="border-t border-[#181C26] divide-y divide-[#181C26] bg-[#0A0D14]">
                      {stage.items.map((item, iIndex) => {
                        const itemProgress = plan.progressMap[item.id];
                        const isDone = itemProgress?.status === "DONE";

                        return (
                          <Link
                            key={item.id}
                            href={`/study-plans/${plan.slug}/learn/${item.id}`}
                            className="p-3.5 flex items-center justify-between hover:bg-[#111724] transition-colors group"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                                  isDone
                                    ? "bg-emerald-950 border-emerald-600 text-emerald-400"
                                    : "bg-[#181C26] border-[#1E2638] text-slate-500 group-hover:border-cyan-500"
                                }`}
                              >
                                {isDone ? (
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                ) : (
                                  <span className="text-[10px] font-mono">{iIndex + 1}</span>
                                )}
                              </div>

                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-medium text-[#EEF1F5] group-hover:text-cyan-400 transition-colors truncate">
                                    {item.title}
                                  </span>
                                  <span className="px-1.5 py-0.2 rounded text-[10px] bg-[#181C26] text-slate-300 font-mono shrink-0">
                                    {item.type}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              <span className="text-[11px] font-mono text-slate-500 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {item.estimatedMins}m
                              </span>
                              <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all" />
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Progress & Social Four-Pillar Hub */}
        <div className="space-y-5">
          {/* Progress Tracker Card */}
          <div className="rounded-xl bg-[#0E131F] border border-[#1E2638] p-5 space-y-4 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#9EABC0] flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-cyan-400" />
              <span>Track Progress</span>
            </h3>

            {plan.isEnrolled && plan.enrollment ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Completion</span>
                  <span className="text-cyan-400 font-bold text-sm">
                    {plan.enrollment.progressPercent}%
                  </span>
                </div>

                <div className="w-full h-2 bg-[#181C26] rounded-full overflow-hidden border border-[#1E2638]">
                  <div
                    className="h-full bg-cyan-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(plan.enrollment.progressPercent, 4)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-1">
                  <span>{plan.enrollment.completedCount} steps solved</span>
                  <span>{plan.enrollment.totalItems} total</span>
                </div>

                <div className="p-3 rounded-lg bg-[#12161F] border border-[#1E2638] space-y-1">
                  <div className="text-[11px] text-slate-400">Weekly Target</div>
                  <div className="text-xs font-bold text-[#EEF1F5] flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-amber-400" />
                    <span>{plan.enrollment.weeklyGoal} steps / week</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-lg bg-[#12161F] text-center space-y-2 border border-[#1E2638]">
                <p className="text-xs text-slate-400">
                  Enroll to track your step completions, earn the profile badge, and sync with your daily streak.
                </p>
                <button
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="w-full px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition-colors disabled:opacity-50"
                >
                  {enrolling ? "Enrolling..." : "Enroll in Roadmap"}
                </button>
              </div>
            )}
          </div>

          {/* Social Hook: Community Study Group */}
          {communityLink && (
            <div className="rounded-xl bg-[#0E131F] border border-[#1E2638] p-5 space-y-3 shadow-sm">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#9EABC0] flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
                <span>Official Study Group</span>
              </h3>
              <p className="text-xs text-slate-400">
                Connect with peers on this exact roadmap. Ask questions, pair program, and hop into the LiveKit audio study room.
              </p>
              <Link
                href={`/communities/${communityLink.slug}`}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#181C26] hover:bg-[#1E2638] text-cyan-400 border border-[#1E2638] text-xs font-semibold transition-colors"
              >
                <span>Join {communityLink.name}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          {/* Compete Hook: Topic Battle Arena */}
          <div className="rounded-xl bg-[#0E131F] border border-[#1E2638] p-5 space-y-3 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#9EABC0] flex items-center gap-1.5">
              <Swords className="w-3.5 h-3.5 text-rose-400" />
              <span>Battle on this Topic</span>
            </h3>
            <p className="text-xs text-slate-400">
              Test your speed under pressure against a peer on {plan.tags.slice(0, 2).join(" & ")}.
            </p>
            <Link
              href="/battle"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold transition-colors"
            >
              <Swords className="w-3.5 h-3.5" />
              <span>Queue 1v1 Topic Duel</span>
            </Link>
          </div>

          {/* Hire Hook: Profile Completion Badge */}
          {plan.badges.length > 0 && (
            <div className="rounded-xl bg-[#0E131F] border border-[#1E2638] p-5 space-y-3 shadow-sm">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#9EABC0] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Verified Credential</span>
              </h3>
              {plan.badges.map((b) => (
                <div key={b.id} className="flex items-center gap-3 p-3 rounded-lg bg-[#12161F] border border-[#1E2638]">
                  <div className="w-8 h-8 rounded-lg bg-emerald-950/60 border border-emerald-800/50 flex items-center justify-center text-emerald-400">
                    <Award className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#EEF1F5]">{b.title}</div>
                    <div className="text-[10px] text-slate-400">+{b.xpAward} XP on profile completion</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
