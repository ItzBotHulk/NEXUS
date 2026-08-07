"use client";

import { useState } from "react";
import { BookOpen, Lightbulb, History, CheckCircle2 } from "lucide-react";

interface ProblemStatementProps {
  problem: {
    title: string;
    difficulty: string;
    category: string;
    description: string;
    hints?: string[];
    acceptanceRate?: string;
  };
}

export function ProblemStatement({ problem }: ProblemStatementProps) {
  const [activeTab, setActiveTab] = useState<"description" | "hints" | "submissions">("description");

  return (
    <div className="h-full bg-surface/70 border border-surface-border rounded-xl flex flex-col glass-card overflow-hidden">
      {/* Header Tabs */}
      <div className="flex items-center gap-2 border-b border-surface-border px-4 py-2 bg-surface/90">
        <button
          onClick={() => setActiveTab("description")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeTab === "description"
              ? "bg-nexus-purple/20 text-nexus-purpleGlow border border-nexus-purple/30"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" /> Description
        </button>
        <button
          onClick={() => setActiveTab("hints")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeTab === "hints"
              ? "bg-nexus-purple/20 text-nexus-purpleGlow border border-nexus-purple/30"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Lightbulb className="w-3.5 h-3.5" /> Hints ({problem.hints?.length || 0})
        </button>
      </div>

      {/* Main Tab Content */}
      <div className="flex-1 p-6 overflow-y-auto space-y-6 text-slate-300 text-sm">
        {activeTab === "description" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-surface-border">
              <h2 className="text-xl font-extrabold text-white">{problem.title}</h2>
              <span
                className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                  problem.difficulty === "EASY"
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                }`}
              >
                {problem.difficulty}
              </span>
            </div>

            {/* Markdown description view */}
            <div className="prose prose-invert max-w-none text-xs sm:text-sm leading-relaxed space-y-4 whitespace-pre-line font-sans">
              {problem.description}
            </div>
          </div>
        )}

        {activeTab === "hints" && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-400" /> Algorithmic Hints
            </h3>
            {problem.hints && problem.hints.length > 0 ? (
              problem.hints.map((hint, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-background/60 border border-surface-border space-y-1"
                >
                  <div className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                    Hint #{idx + 1}
                  </div>
                  <p className="text-xs text-slate-300">{hint}</p>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500">No hints available for this problem.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
