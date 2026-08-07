"use client";

import { CheckCircle2, XCircle, Clock, Zap, Terminal } from "lucide-react";

interface ConsolePanelProps {
  result: any;
  loading: boolean;
  submissionResult: any;
}

export function ConsolePanel({ result, loading, submissionResult }: ConsolePanelProps) {
  if (loading) {
    return (
      <div className="h-full p-6 bg-surface/80 border border-surface-border rounded-xl flex items-center justify-center text-slate-400 font-mono text-xs gap-2">
        <div className="w-4 h-4 rounded-full border-2 border-nexus-purple border-t-transparent animate-spin" />
        Running test cases in isolated sandbox...
      </div>
    );
  }

  if (submissionResult) {
    return (
      <div className="h-full p-6 bg-surface/80 border border-surface-border rounded-xl space-y-4 font-mono text-xs">
        <div className="flex items-center justify-between pb-3 border-b border-surface-border">
          <span className="text-base font-bold text-emerald-400 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" /> {submissionResult.message}
          </span>
          <span className="text-xs text-amber-400 font-bold">
            +{submissionResult.xpEarned} XP Earned!
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-3 rounded-lg bg-background border border-surface-border">
            <div className="text-[10px] text-slate-500 uppercase">Test Cases</div>
            <div className="text-sm font-bold text-white mt-0.5">
              {submissionResult.passCount}/{submissionResult.totalCount} Passed
            </div>
          </div>
          <div className="p-3 rounded-lg bg-background border border-surface-border">
            <div className="text-[10px] text-slate-500 uppercase">Runtime</div>
            <div className="text-sm font-bold text-white mt-0.5">{submissionResult.executionTime}</div>
          </div>
          <div className="p-3 rounded-lg bg-background border border-surface-border">
            <div className="text-[10px] text-slate-500 uppercase">Memory</div>
            <div className="text-sm font-bold text-white mt-0.5">{submissionResult.memory}</div>
          </div>
          <div className="p-3 rounded-lg bg-background border border-surface-border">
            <div className="text-[10px] text-slate-500 uppercase">Speed Rank</div>
            <div className="text-sm font-bold text-emerald-400 mt-0.5">
              Beats {submissionResult.runtimePercentile}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="h-full p-6 bg-surface/80 border border-surface-border rounded-xl flex items-center justify-center text-slate-500 font-mono text-xs gap-2">
        <Terminal className="w-4 h-4" /> Click "Run Code" or "Submit" to test your solution.
      </div>
    );
  }

  return (
    <div className="h-full p-6 bg-surface/80 border border-surface-border rounded-xl space-y-4 font-mono text-xs overflow-y-auto">
      <div className="flex items-center justify-between pb-2 border-b border-surface-border">
        <span className="font-bold text-white flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Test Execution Results ({result.passCount}/{result.totalCount} Passed)
        </span>
        <div className="flex items-center gap-4 text-slate-400 text-[11px]">
          <span>Runtime: {result.executionTime} ms</span>
          <span>Memory: {result.memory}</span>
        </div>
      </div>

      <div className="space-y-3">
        {result.testResults?.map((tr: any) => (
          <div
            key={tr.testCaseIndex}
            className="p-3 rounded-xl bg-background/80 border border-surface-border space-y-1.5"
          >
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold text-slate-300">Test Case #{tr.testCaseIndex}</span>
              {tr.passed ? (
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Passed
                </span>
              ) : (
                <span className="text-rose-400 font-bold flex items-center gap-1">
                  <XCircle className="w-3.5 h-3.5" /> Failed
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
              <div>
                <span className="text-slate-500 block">Input:</span>
                <span className="text-slate-200">{tr.input}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Expected Output:</span>
                <span className="text-emerald-400">{tr.expectedOutput}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
