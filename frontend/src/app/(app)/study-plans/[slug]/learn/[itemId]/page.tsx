"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  BookOpen,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  FileText,
  Code2,
  HelpCircle,
  CheckSquare,
  Swords,
  ExternalLink,
  Copy,
  Check,
  Menu,
  X,
  MessageSquare,
  Lock,
  Play,
  Save,
  RotateCcw,
  Sparkles,
  Award,
  Clock,
  Layers,
} from "lucide-react";

interface SyllabusItem {
  id: string;
  title: string;
  type: string;
  estimatedMins: number;
}

interface SyllabusStage {
  id: string;
  title: string;
  order: number;
  items: SyllabusItem[];
}

interface ItemData {
  plan: {
    id: string;
    slug: string;
    title: string;
    level: string;
    community?: {
      id: string;
      name: string;
      slug: string;
      icon?: string | null;
    } | null;
  };
  stage: {
    id: string;
    title: string;
    order: number;
  };
  item: {
    id: string;
    stableId: string;
    type: string;
    title: string;
    estimatedMins: number;
    problemSlug?: string | null;
    url?: string | null;
    contentJson?: string | null;
    checkpointRule?: string | null;
  };
  progress: {
    status: string;
    score?: number | null;
    notes?: string;
    completedAt?: string | null;
  };
  isEnrolled: boolean;
  problemDetails?: {
    id: string;
    slug: string;
    title: string;
    difficulty: string;
    description: string;
    tags: string;
    isSolved: boolean;
  } | null;
  prevItem?: { id: string; title: string; type: string } | null;
  nextItem?: { id: string; title: string; type: string } | null;
  syllabus: SyllabusStage[];
}

export default function StudyPlanLearningViewPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const itemId = params?.itemId as string;
  const router = useRouter();
  const { data: session } = useSession();

  const [data, setData] = useState<ItemData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syllabusOpen, setSyllabusOpen] = useState(true);

  // Private Notes state
  const [notes, setNotes] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSavedNotice, setNotesSavedNotice] = useState(false);
  const [showNotes, setShowNotes] = useState(false);

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
  const [quizResults, setQuizResults] = useState<any>(null);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);

  // Copy state for code blocks
  const [copiedCode, setCopiedCode] = useState(false);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";
  const userEmail = session?.user?.email || "";

  const fetchItemData = async () => {
    try {
      setLoading(true);
      setError(null);
      const headers: Record<string, string> = {};
      if (userEmail) headers["x-user-email"] = userEmail;

      const res = await fetch(`${API_URL}/api/study-plans/${slug}/items/${itemId}`, { headers });
      if (!res.ok) {
        if (res.status === 404) throw new Error("Learning step not found");
        throw new Error("Failed to load step");
      }
      const itemData: ItemData = await res.json();
      setData(itemData);
      setNotes(itemData.progress?.notes || "");
      setQuizResults(null);
      setQuizAnswers([]);
    } catch (err: any) {
      console.error("Error fetching item data:", err);
      setError(err.message || "Failed to load learning step");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (slug && itemId) {
      fetchItemData();
    }
  }, [slug, itemId, userEmail]);

  // Handle Mark Done toggle
  const handleToggleDone = async () => {
    if (!data) return;
    const currentStatus = data.progress?.status;
    const nextStatus = currentStatus === "DONE" ? "IN_PROGRESS" : "DONE";

    try {
      const res = await fetch(`${API_URL}/api/study-plans/${slug}/items/${itemId}/progress`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(userEmail ? { "x-user-email": userEmail } : {}),
        },
        body: JSON.stringify({ status: nextStatus, notes }),
      });

      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error || "Failed to update progress");
      }

      await fetchItemData();
    } catch (err: any) {
      alert(err.message || "Error updating progress");
    }
  };

  // Handle Auto-Save Notes
  const handleSaveNotes = async () => {
    try {
      setSavingNotes(true);
      const res = await fetch(`${API_URL}/api/study-plans/${slug}/items/${itemId}/notes`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(userEmail ? { "x-user-email": userEmail } : {}),
        },
        body: JSON.stringify({ notes }),
      });

      if (res.ok) {
        setNotesSavedNotice(true);
        setTimeout(() => setNotesSavedNotice(false), 2000);
      }
    } catch (err) {
      console.error("Error saving notes:", err);
    } finally {
      setSavingNotes(false);
    }
  };

  // Handle Quiz Submission
  const handleSubmitQuiz = async () => {
    try {
      setSubmittingQuiz(true);
      const res = await fetch(`${API_URL}/api/study-plans/${slug}/items/${itemId}/quiz`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(userEmail ? { "x-user-email": userEmail } : {}),
        },
        body: JSON.stringify({ answers: quizAnswers }),
      });

      if (!res.ok) throw new Error("Quiz evaluation failed");
      const resultData = await res.json();
      setQuizResults(resultData);
      if (resultData.passed) {
        await fetchItemData();
      }
    } catch (err: any) {
      alert(err.message || "Failed to submit quiz");
    } finally {
      setSubmittingQuiz(false);
    }
  };

  // Keyboard Navigation: Left / Right Arrows
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowRight" && data?.nextItem) {
        router.push(`/study-plans/${slug}/learn/${data.nextItem.id}`);
      } else if (e.key === "ArrowLeft" && data?.prevItem) {
        router.push(`/study-plans/${slug}/learn/${data.prevItem.id}`);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [data, slug, router]);

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-64px)] items-center justify-center bg-[#0A0D14]">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400 font-mono">Loading learning environment...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-rose-950/60 border border-rose-800 flex items-center justify-center text-rose-400 mx-auto">
          <BookOpen className="w-6 h-6" />
        </div>
        <h2 className="text-base font-bold text-[#EEF1F5]">{error || "Item not found"}</h2>
        <Link
          href={`/study-plans/${slug}`}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#181C26] hover:bg-[#1E2638] text-xs font-semibold text-cyan-400 border border-[#1E2638]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Roadmap Overview
        </Link>
      </div>
    );
  }

  const isDone = data.progress?.status === "DONE";
  const itemType = data.item.type;

  // Parse Quiz Content safely
  let quizData: { questions: Array<{ q: string; options: string[]; answer: number; explanation: string }> } = { questions: [] };
  if (itemType === "QUIZ" && data.item.contentJson) {
    try {
      quizData = JSON.parse(data.item.contentJson);
    } catch {
      quizData = { questions: [] };
    }
  }

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden bg-[#0A0D14] text-[#EEF1F5]">
      {/* 1. Left Collapsible Syllabus Sidebar */}
      <aside
        className={`bg-[#0E131F] border-r border-[#1E2638] transition-all duration-300 flex flex-col shrink-0 ${
          syllabusOpen ? "w-72" : "w-0 overflow-hidden border-r-0"
        }`}
      >
        <div className="p-4 border-b border-[#1E2638] flex items-center justify-between bg-[#12161F]">
          <div className="truncate">
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block font-mono">
              Syllabus Outline
            </span>
            <span className="text-xs font-bold text-[#EEF1F5] truncate block mt-0.5">
              {data.plan.title}
            </span>
          </div>
          <button
            onClick={() => setSyllabusOpen(false)}
            className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-[#181C26] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-4 text-xs scrollbar-none">
          {data.syllabus.map((stage, sIdx) => (
            <div key={stage.id} className="space-y-1">
              <div className="text-[11px] font-bold text-slate-400 px-2 py-1 uppercase tracking-wider flex items-center justify-between">
                <span>Stage {sIdx + 1}</span>
                <span className="text-[10px] font-mono text-slate-500">{stage.items.length} items</span>
              </div>
              <div className="space-y-0.5">
                {stage.items.map((it) => {
                  const isCurrent = it.id === data.item.id;
                  return (
                    <Link
                      key={it.id}
                      href={`/study-plans/${slug}/learn/${it.id}`}
                      className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-colors truncate ${
                        isCurrent
                          ? "bg-cyan-950/70 text-cyan-300 font-semibold border border-cyan-800/60"
                          : "text-slate-400 hover:text-[#EEF1F5] hover:bg-[#181C26]"
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-600 shrink-0" />
                      <span className="truncate flex-1">{it.title}</span>
                      <span className="text-[10px] font-mono text-slate-500 shrink-0">
                        {it.estimatedMins}m
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* 2. Main Studio Learning Pane */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Header Bar */}
        <header className="h-14 px-6 border-b border-[#1E2638] bg-[#0E131F] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 truncate">
            {!syllabusOpen && (
              <button
                onClick={() => setSyllabusOpen(true)}
                className="p-1.5 rounded-lg bg-[#181C26] hover:bg-[#1E2638] text-slate-300 border border-[#1E2638] transition-colors"
                title="Open Syllabus"
              >
                <Menu className="w-4 h-4" />
              </button>
            )}

            <Link
              href={`/study-plans/${slug}`}
              className="text-xs text-slate-400 hover:text-cyan-400 flex items-center gap-1 transition-colors shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Roadmap</span>
            </Link>

            <span className="text-slate-600">/</span>

            <div className="truncate">
              <span className="text-xs font-bold text-[#EEF1F5] truncate block">
                {data.item.title}
              </span>
            </div>

            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#181C26] text-slate-300 border border-[#1E2638] shrink-0">
              {itemType}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {notesSavedNotice && (
              <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
                <Check className="w-3 h-3" /> Notes saved
              </span>
            )}
            <button
              onClick={() => setShowNotes(!showNotes)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                showNotes
                  ? "bg-cyan-950/70 border-cyan-800 text-cyan-300"
                  : "bg-[#181C26] border-[#1E2638] text-slate-300 hover:text-white"
              }`}
            >
              Private Notes
            </button>
          </div>
        </header>

        {/* Content Body (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-10 max-w-4xl mx-auto w-full space-y-8">
          {/* Item Meta Title */}
          <div className="border-b border-[#1E2638] pb-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
              <span>Stage {data.stage.order}: {data.stage.title}</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" /> ~{data.item.estimatedMins} minutes
              </span>
            </div>
            <h1 className="text-xl lg:text-2xl font-bold tracking-tight text-[#EEF1F5]">
              {data.item.title}
            </h1>
          </div>

          {/* DYNAMIC ITEM CONTENT RENDERER */}

          {/* 1. READING ITEM */}
          {itemType === "READING" && (
            <div className="space-y-6">
              <div className="prose prose-invert prose-cyan max-w-none text-xs lg:text-sm leading-relaxed text-[#D6DEE8] space-y-4">
                <div className="p-4 rounded-xl bg-[#0E131F] border border-[#1E2638] space-y-2">
                  <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-wider font-mono">
                    Conceptual Architecture
                  </h3>
                  <p className="text-xs text-[#9EABC0]">
                    Read through the invariant and theoretical complexity constraints below before proceeding to the code verification problem.
                  </p>
                </div>

                <div className="bg-[#0E131F] border border-[#1E2638] rounded-xl p-6 font-sans space-y-4 leading-relaxed">
                  <div className="whitespace-pre-wrap font-sans text-xs lg:text-sm">
                    {data.item.contentJson || "No reading content provided for this item."}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. PROBLEM ITEM (Problem Studio Bridge) */}
          {itemType === "PROBLEM" && data.problemDetails && (
            <div className="space-y-6">
              <div className="rounded-xl border border-[#1E2638] bg-[#0E131F] p-6 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-950/70 text-amber-300 border border-amber-800/50">
                        {data.problemDetails.difficulty}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">
                        Tags: {data.problemDetails.tags}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-[#EEF1F5] mt-2">
                      {data.problemDetails.title}
                    </h2>
                  </div>

                  {data.problemDetails.isSolved ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-950/80 text-emerald-300 border border-emerald-800 text-xs font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Verified Solved</span>
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-lg bg-[#181C26] text-slate-400 border border-[#1E2638] text-xs font-mono">
                      Not Solved Yet
                    </span>
                  )}
                </div>

                <div className="p-4 rounded-lg bg-[#0A0D14] border border-[#181C26] text-xs text-[#9EABC0] leading-relaxed line-clamp-4">
                  {data.problemDetails.description}
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-xs text-slate-400">
                    Solve this challenge in the Monaco Problem Studio. Your submission is evaluated against 10 hidden testcases; an <span className="text-emerald-400 font-bold">ACCEPTED</span> verdict automatically completes this step.
                  </div>

                  <Link
                    href={`/problems/${data.problemDetails.slug}?fromPlan=${slug}&item=${data.item.id}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs transition-colors shadow-sm shrink-0"
                  >
                    <Code2 className="w-4 h-4" />
                    <span>Launch in Problem Studio</span>
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* 3. QUIZ ITEM */}
          {itemType === "QUIZ" && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-[#0E131F] border border-[#1E2638]">
                <h3 className="text-xs font-bold text-[#EEF1F5] flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-purple-400" />
                  <span>Knowledge Check (Pass threshold: 70%)</span>
                </h3>
              </div>

              {quizData.questions.map((question, qIdx) => {
                const result = quizResults?.results?.find((r: any) => r.questionIndex === qIdx);

                return (
                  <div
                    key={qIdx}
                    className="p-5 rounded-xl bg-[#0E131F] border border-[#1E2638] space-y-4"
                  >
                    <div className="text-xs lg:text-sm font-semibold text-[#EEF1F5]">
                      <span className="text-purple-400 font-mono mr-2">Q{qIdx + 1}.</span>
                      {question.q}
                    </div>

                    <div className="space-y-2">
                      {question.options.map((opt, oIdx) => {
                        const isSelected = quizAnswers[qIdx] === oIdx;
                        let optStyle = "bg-[#12161F] border-[#1E2638] text-slate-300 hover:border-slate-600";

                        if (result) {
                          if (oIdx === result.correctAnswer) {
                            optStyle = "bg-emerald-950/70 border-emerald-500 text-emerald-300";
                          } else if (isSelected && !result.isCorrect) {
                            optStyle = "bg-rose-950/70 border-rose-500 text-rose-300";
                          }
                        } else if (isSelected) {
                          optStyle = "bg-purple-950/60 border-purple-500 text-purple-300";
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={!!quizResults}
                            onClick={() => {
                              const nextAns = [...quizAnswers];
                              nextAns[qIdx] = oIdx;
                              setQuizAnswers(nextAns);
                            }}
                            className={`w-full p-3 rounded-lg text-left text-xs border transition-colors flex items-center gap-3 ${optStyle}`}
                          >
                            <span className="w-4 h-4 rounded-full border border-current flex items-center justify-center shrink-0">
                              {isSelected && <span className="w-2 h-2 rounded-full bg-current" />}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {result && (
                      <div
                        className={`p-3 rounded-lg text-xs leading-relaxed border ${
                          result.isCorrect
                            ? "bg-emerald-950/40 border-emerald-800 text-emerald-300"
                            : "bg-rose-950/40 border-rose-800 text-rose-300"
                        }`}
                      >
                        <span className="font-bold">
                          {result.isCorrect ? "Correct! " : "Incorrect. "}
                        </span>
                        {result.explanation}
                      </div>
                    )}
                  </div>
                );
              })}

              {!quizResults ? (
                <button
                  onClick={handleSubmitQuiz}
                  disabled={submittingQuiz || quizAnswers.length < quizData.questions.length}
                  className="px-5 py-2.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition-colors shadow-sm disabled:opacity-50"
                >
                  {submittingQuiz ? "Evaluating..." : "Submit Quiz Answers"}
                </button>
              ) : (
                <div className="p-4 rounded-xl bg-[#0E131F] border border-[#1E2638] flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-400">Score: </span>
                    <span
                      className={`text-sm font-bold font-mono ${
                        quizResults.passed ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {quizResults.score}%
                    </span>
                    <span className="text-xs text-slate-400 ml-2">
                      ({quizResults.passed ? "Passed — step marked done" : "Failed — retake to pass"})
                    </span>
                  </div>
                  {!quizResults.passed && (
                    <button
                      onClick={() => {
                        setQuizResults(null);
                        setQuizAnswers([]);
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-[#181C26] hover:bg-[#1E2638] text-xs font-semibold text-purple-300 border border-[#1E2638]"
                    >
                      Retake Quiz
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 4. CHECKPOINT ITEM */}
          {itemType === "CHECKPOINT" && (
            <div className="p-6 rounded-xl bg-[#0E131F] border border-rose-900/40 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-rose-950/70 border border-rose-800/60 flex items-center justify-center text-rose-400">
                  <Swords className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-rose-400 block font-bold">
                    Arena Checkpoint
                  </span>
                  <h3 className="text-sm font-bold text-[#EEF1F5]">{data.item.title}</h3>
                </div>
              </div>

              <p className="text-xs text-[#9EABC0] leading-relaxed">
                Checkpoints require proving your real-time speed against live opponents. Jump into the 1v1 battle arena on this stage's core algorithms.
              </p>

              <div className="pt-2 flex items-center justify-between">
                <span className="text-[11px] font-mono text-slate-400">
                  Rule: {data.item.checkpointRule || "Win 1 topic duel"}
                </span>
                <Link
                  href="/battle"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs transition-colors shadow-sm"
                >
                  <Swords className="w-4 h-4" />
                  <span>Enter 1v1 Arena</span>
                </Link>
              </div>
            </div>
          )}

          {/* 5. VIDEO_LINK / ARTICLE_LINK */}
          {(itemType === "VIDEO_LINK" || itemType === "ARTICLE_LINK") && (
            <div className="p-6 rounded-xl bg-[#0E131F] border border-[#1E2638] space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-cyan-950/70 border border-cyan-800/60 flex items-center justify-center text-cyan-400">
                  <ExternalLink className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 block font-bold">
                    Curated {itemType === "VIDEO_LINK" ? "Video Resource" : "Article Reference"}
                  </span>
                  <h3 className="text-sm font-bold text-[#EEF1F5]">{data.item.title}</h3>
                </div>
              </div>

              <p className="text-xs text-[#9EABC0]">
                Official external material curated by curriculum admins. Open link in a new tab to study the concept.
              </p>

              {data.item.url && (
                <div className="pt-2">
                  <a
                    href={data.item.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#181C26] hover:bg-[#1E2638] text-cyan-400 text-xs font-semibold border border-[#1E2638] transition-colors"
                  >
                    <span>Open Reference Resource</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          )}

          {/* Private Notes Panel (Collapsible) */}
          {showNotes && (
            <div className="p-5 rounded-xl bg-[#0E131F] border border-cyan-800/40 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-[#EEF1F5] flex items-center gap-2">
                  <Save className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Private Notes (Encrypted to your account)</span>
                </h4>
                <button
                  onClick={handleSaveNotes}
                  disabled={savingNotes}
                  className="px-3 py-1 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-semibold transition-colors disabled:opacity-50"
                >
                  {savingNotes ? "Saving..." : "Save Notes"}
                </button>
              </div>

              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                onBlur={handleSaveNotes}
                rows={4}
                placeholder="Write your key takeaways, time complexity derivations, or algorithmic edge cases here..."
                className="w-full bg-[#12161F] border border-[#1E2638] rounded-lg p-3 text-xs text-[#EEF1F5] placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono leading-relaxed"
              />
            </div>
          )}
        </div>

        {/* Footer Navigation Bar */}
        <footer className="h-16 px-6 border-t border-[#1E2638] bg-[#0E131F] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            {data.prevItem ? (
              <Link
                href={`/study-plans/${slug}/learn/${data.prevItem.id}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#181C26] hover:bg-[#1E2638] text-xs font-semibold text-slate-300 border border-[#1E2638] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Previous</span>
              </Link>
            ) : (
              <span className="text-xs text-slate-500 font-mono px-2">First step</span>
            )}

            {data.plan.community && (
              <Link
                href={`/communities/${data.plan.community.slug}`}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-cyan-400 transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Ask Study Group</span>
              </Link>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Mark Done Toggle (Disabled for PROBLEM which requires verified code pass) */}
            {itemType !== "PROBLEM" ? (
              <button
                onClick={handleToggleDone}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  isDone
                    ? "bg-emerald-950/80 border-emerald-600 text-emerald-300 hover:bg-emerald-900"
                    : "bg-[#181C26] border-[#1E2638] text-slate-300 hover:bg-[#1E2638]"
                }`}
              >
                {isDone ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Completed</span>
                  </>
                ) : (
                  <>
                    <Circle className="w-4 h-4 text-slate-400" />
                    <span>Mark as Done</span>
                  </>
                )}
              </button>
            ) : (
              <div className="text-[11px] font-mono text-slate-400 hidden sm:block">
                Auto-completes on ACCEPTED code run
              </div>
            )}

            {data.nextItem ? (
              <Link
                href={`/study-plans/${slug}/learn/${data.nextItem.id}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs transition-colors shadow-sm"
              >
                <span>Next Step</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            ) : (
              <Link
                href={`/study-plans/${slug}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors shadow-sm"
              >
                <Award className="w-4 h-4" />
                <span>Finish Roadmap</span>
              </Link>
            )}
          </div>
        </footer>
      </main>
    </div>
  );
}
