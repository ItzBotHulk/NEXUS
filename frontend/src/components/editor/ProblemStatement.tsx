"use client";

import { useState } from "react";
import {
  BookOpen,
  Lightbulb,
  FileCode,
  History,
  MessageSquare,
  CheckCircle2,
  XCircle,
  Clock,
  HardDrive,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronRight,
  ThumbsUp,
  Send,
  Sparkles,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";
import { Badge } from "@/components/ui";

interface SubmissionItem {
  id: string;
  status: string;
  language: string;
  executionTime: number;
  memory: number;
  createdAt: string;
  code?: string;
}

interface CommunitySolution {
  id: string;
  language: string;
  executionTime: number;
  memory: number;
  createdAt: string;
  user: {
    username: string;
    profile: { currentRank: string; rating: number } | null;
  };
}

interface ProblemStatementProps {
  problem: {
    id?: string;
    title: string;
    difficulty: string;
    category: string;
    description: string;
    hints?: string[];
    solutionExplanation?: string | null;
    acceptanceRate?: string | number;
    userSubmissions?: SubmissionItem[];
    communitySolutions?: CommunitySolution[];
  };
  onLoadCode?: (code: string, language: string) => void;
}

export function ProblemStatement({ problem, onLoadCode }: ProblemStatementProps) {
  const [activeTab, setActiveTab] = useState<
    "description" | "hints" | "editorial" | "submissions"
  >("description");

  const [revealedHints, setRevealedHints] = useState<{ [index: number]: boolean }>({});
  const [isEditorialUnlocked, setIsEditorialUnlocked] = useState(false);
  const [expandedSubmission, setExpandedSubmission] = useState<string | null>(null);

  const hintsList = problem.hints || [];
  const submissions = problem.userSubmissions || [];

  const toggleHint = (idx: number) => {
    setRevealedHints((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const diffVariant =
    problem.difficulty.toUpperCase() === "HARD"
      ? "hard"
      : problem.difficulty.toUpperCase() === "MEDIUM"
      ? "medium"
      : "easy";

  return (
    <div className="h-full bg-[#12161F] border border-[#1E2638] rounded-xl flex flex-col overflow-hidden text-[#EEF1F5] font-sans">
      {/* Tab Navigation Header */}
      <div className="flex items-center gap-1 border-b border-[#1E2638] px-3 py-2 bg-[#0E131F] overflow-x-auto scrollbar-none">
        <button
          type="button"
          onClick={() => setActiveTab("description")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 ${
            activeTab === "description"
              ? "bg-[#161C27] text-cyan-400 border border-[#2B3547] shadow-sm"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" /> Description
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("hints")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 ${
            activeTab === "hints"
              ? "bg-[#161C27] text-cyan-400 border border-[#2B3547] shadow-sm"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Lightbulb className="w-3.5 h-3.5" /> Hints ({hintsList.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("editorial")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 ${
            activeTab === "editorial"
              ? "bg-[#161C27] text-cyan-400 border border-[#2B3547] shadow-sm"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Editorial
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("submissions")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 ${
            activeTab === "submissions"
              ? "bg-[#161C27] text-cyan-400 border border-[#2B3547] shadow-sm"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <History className="w-3.5 h-3.5" /> Submissions ({submissions.length})
        </button>
      </div>

      {/* Tab Content Body */}
      <div className="flex-1 p-5 overflow-y-auto space-y-5 text-sm">
        {/* 1. DESCRIPTION TAB */}
        {activeTab === "description" && (
          <div className="space-y-4">
            <div className="flex items-baseline justify-between pb-3 border-b border-[#1E2638]">
              <div>
                <h1 className="text-lg font-bold text-white tracking-tight">{problem.title}</h1>
                <div className="flex items-center gap-3 text-xs text-slate-400 mt-1 font-mono">
                  <span>{problem.category}</span>
                  <span>•</span>
                  <span>Acceptance: {problem.acceptanceRate ? `${problem.acceptanceRate}%` : "50.0%"}</span>
                </div>
              </div>
              <Badge variant={diffVariant} size="sm">
                {problem.difficulty}
              </Badge>
            </div>

            {/* Problem Statement text */}
            <div className="text-xs leading-relaxed space-y-3 whitespace-pre-line text-slate-300 font-sans">
              {problem.description}
            </div>
          </div>
        )}

        {/* 2. HINTS TAB */}
        {activeTab === "hints" && (
          <div className="space-y-4">
            <div className="pb-3 border-b border-[#1E2638]">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-400" />
                <h2 className="text-sm font-bold text-white">Tiered Hints & Invariants</h2>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Reveal one hint at a time to nudge your intuition without spoiling the full solution.
              </p>
            </div>

            {hintsList.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No hints available for this problem.</p>
            ) : (
              <div className="space-y-3">
                {hintsList.map((hint, idx) => {
                  const isRevealed = !!revealedHints[idx];
                  return (
                    <div
                      key={idx}
                      className="border border-[#1E2638] rounded-xl bg-[#0E131F] overflow-hidden transition-all"
                    >
                      <button
                        type="button"
                        onClick={() => toggleHint(idx)}
                        className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-[#161C27] transition-colors"
                      >
                        <span className="text-xs font-semibold text-white flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-[#181C26] border border-[#2B3547] text-[10px] font-mono flex items-center justify-center text-cyan-400">
                            {idx + 1}
                          </span>
                          <span>Hint {idx + 1}</span>
                        </span>
                        <div className="flex items-center gap-1.5 text-xs text-slate-400">
                          <span>{isRevealed ? "Hide" : "Reveal"}</span>
                          {isRevealed ? (
                            <ChevronDown className="w-4 h-4 text-cyan-400" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </div>
                      </button>

                      {isRevealed && (
                        <div className="px-4 pb-4 pt-1 text-xs text-slate-300 leading-relaxed border-t border-[#1E2638] bg-[#12161F] animate-in fade-in duration-150">
                          {hint}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 3. EDITORIAL TAB */}
        {activeTab === "editorial" && (
          <div className="space-y-4">
            <div className="pb-3 border-b border-[#1E2638]">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <h2 className="text-sm font-bold text-white">Official CodeQuest Algorithmic Editorial</h2>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Mathematical analysis, invariant proofs, and reference solution written by CodeQuest engineers.
              </p>
            </div>

            {!isEditorialUnlocked ? (
              <div className="p-5 rounded-xl bg-[#0E131F] border border-[#1E2638] space-y-3 text-center">
                <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto" />
                <h3 className="text-sm font-bold text-white">Reveal Editorial Solution?</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                  We recommend spending at least 15 minutes attempting the problem and testing your hypotheses before viewing the official solution.
                </p>
                <button
                  type="button"
                  onClick={() => setIsEditorialUnlocked(true)}
                  className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition-colors shadow-sm"
                >
                  Unlock & View Editorial
                </button>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#0E131F] border border-[#1E2638] space-y-4 text-xs text-slate-300 font-sans leading-relaxed whitespace-pre-line">
                {problem.solutionExplanation || (
                  <p className="text-slate-500 italic">Official editorial currently being drafted.</p>
                )}
              </div>
            )}
          </div>
        )}

        {/* 4. SUBMISSIONS TAB */}
        {activeTab === "submissions" && (
          <div className="space-y-4">
            <div className="pb-3 border-b border-[#1E2638]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-cyan-400" />
                  <h2 className="text-sm font-bold text-white">Your Past Submissions</h2>
                </div>
                <span className="text-xs font-mono text-slate-400">{submissions.length} Total</span>
              </div>
            </div>

            {submissions.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-xs space-y-1">
                <FileCode className="w-8 h-8 mx-auto opacity-40 mb-2" />
                <p>No submissions recorded for this problem yet.</p>
                <p className="text-[11px] text-slate-600">Run or Submit your solution to track performance over time.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {submissions.map((sub) => {
                  const isAccepted = sub.status === "ACCEPTED";
                  const isExpanded = expandedSubmission === sub.id;

                  return (
                    <div
                      key={sub.id}
                      className="border border-[#1E2638] rounded-xl bg-[#0E131F] overflow-hidden"
                    >
                      <div className="p-3 flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {isAccepted ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : (
                            <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                          )}
                          <span
                            className={`font-semibold font-mono ${
                              isAccepted ? "text-emerald-400" : "text-rose-400"
                            }`}
                          >
                            {sub.status.replace(/_/g, " ")}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400 capitalize">
                            • {sub.language}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 font-mono text-[11px] text-slate-400 shrink-0">
                          <span>{sub.executionTime ? `${sub.executionTime}ms` : "-"}</span>
                          <span>{sub.memory ? `${sub.memory}MB` : "-"}</span>
                          <span className="text-slate-500">
                            {new Date(sub.createdAt).toLocaleDateString()}
                          </span>

                          {sub.code && onLoadCode && (
                            <button
                              type="button"
                              onClick={() => onLoadCode(sub.code!, sub.language)}
                              className="px-2 py-1 rounded bg-[#181C26] hover:bg-[#242C3D] text-[10px] text-cyan-400 border border-[#2B3547] transition-colors"
                              title="Load code into editor"
                            >
                              Load Code
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
