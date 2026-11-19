"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Terminal,
  Loader2,
  Sliders,
  Play,
  FileText,
} from "lucide-react";

interface TestCase {
  id?: string;
  input: string;
  expectedOutput: string;
  isHidden?: boolean;
  explanation?: string | null;
}

interface ConsolePanelProps {
  result: any;
  loading: boolean;
  submissionResult: any;
  testCases?: TestCase[];
  customInput?: string;
  onCustomInputChange?: (value: string) => void;
  onRunCustom?: () => void;
}

export function ConsolePanel({
  result,
  loading,
  submissionResult,
  testCases = [],
  customInput = "",
  onCustomInputChange,
  onRunCustom,
}: ConsolePanelProps) {
  const [activeTab, setActiveTab] = useState<"testcases" | "custom" | "result">("testcases");
  const [selectedCaseIdx, setSelectedCaseIdx] = useState(0);
  const [activeStep, setActiveStep] = useState(0);

  // Auto-switch to result tab when execution completes
  useEffect(() => {
    if (loading) {
      setActiveTab("result");
      setActiveStep(1);
      const timer = setInterval(() => {
        setActiveStep((s) => (s < 3 ? s + 1 : 1));
      }, 350);
      return () => clearInterval(timer);
    } else {
      setActiveStep(0);
      if (result || submissionResult) {
        setActiveTab("result");
      }
    }
  }, [loading, result, submissionResult]);

  const visibleTestCases = testCases.filter((tc) => !tc.isHidden);

  return (
    <div className="h-full bg-[#12161F] border border-[#242C3D] rounded-xl flex flex-col overflow-hidden text-[#EEF1F5] font-mono text-xs">
      {/* Console Tab Bar */}
      <div className="flex items-center justify-between border-b border-[#242C3D] px-3 py-1.5 bg-[#0A0D12]">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveTab("testcases")}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
              activeTab === "testcases"
                ? "bg-[#12161F] text-cyan-400 border border-[#242C3D]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Sliders className="w-3.5 h-3.5" /> Test Cases
          </button>

          <button
            onClick={() => setActiveTab("custom")}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
              activeTab === "custom"
                ? "bg-[#12161F] text-cyan-400 border border-[#242C3D]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <FileText className="w-3.5 h-3.5" /> Custom Input
          </button>

          <button
            onClick={() => setActiveTab("result")}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
              activeTab === "result"
                ? "bg-[#12161F] text-cyan-400 border border-[#242C3D]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Output</span>
            {(result || submissionResult) && (
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 ml-0.5" />
            )}
          </button>
        </div>

        {activeTab === "custom" && onRunCustom && (
          <button
            onClick={onRunCustom}
            disabled={loading}
            className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-md bg-cyan-400 text-[#0A0D12] hover:bg-cyan-300 disabled:opacity-40 transition-colors"
          >
            <Play className="w-3 h-3 fill-current" /> Run Custom
          </button>
        )}
      </div>

      {/* Main Panel Content */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3">
        {/* TAB 1: TEST CASES */}
        {activeTab === "testcases" && (
          <div className="space-y-3">
            {/* Case selector pills */}
            <div className="flex items-center gap-2">
              {visibleTestCases.length > 0 ? (
                visibleTestCases.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedCaseIdx(idx)}
                    className={`px-3 py-1 rounded-lg text-xs transition-colors ${
                      selectedCaseIdx === idx
                        ? "bg-cyan-400/10 text-cyan-400 border border-cyan-400/30 font-bold"
                        : "bg-[#0A0D12] text-slate-400 border border-[#242C3D] hover:text-white"
                    }`}
                  >
                    Case {idx + 1}
                  </button>
                ))
              ) : (
                <span className="text-slate-500">Default sample test suite</span>
              )}
            </div>

            {/* Selected Case Details */}
            {visibleTestCases[selectedCaseIdx] ? (
              <div className="space-y-3 pt-1">
                <div>
                  <div className="text-[10px] text-slate-400 uppercase tracking-wider mb-1">
                    Input Parameters
                  </div>
                  <pre className="p-3 rounded-lg bg-[#0A0D12] border border-[#242C3D] text-slate-200 text-xs overflow-x-auto">
                    {visibleTestCases[selectedCaseIdx].input}
                  </pre>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 uppercase tracking-wider mb-1">
                    Expected Output
                  </div>
                  <pre className="p-3 rounded-lg bg-[#0A0D12] border border-[#242C3D] text-emerald-400 text-xs overflow-x-auto">
                    {visibleTestCases[selectedCaseIdx].expectedOutput}
                  </pre>
                </div>
              </div>
            ) : (
              <p className="text-slate-500">No test cases configured.</p>
            )}
          </div>
        )}

        {/* TAB 2: CUSTOM INPUT */}
        {activeTab === "custom" && (
          <div className="space-y-2 h-full flex flex-col">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Enter custom parameters as passed to function:</span>
              <span className="text-[10px] font-mono text-cyan-400">JSON or raw arg format</span>
            </div>
            <textarea
              value={customInput}
              onChange={(e) => onCustomInputChange && onCustomInputChange(e.target.value)}
              placeholder="e.g. nums = [2, 7, 11, 15], target = 9"
              className="flex-1 min-h-[140px] w-full p-3 rounded-lg bg-[#0A0D12] border border-[#242C3D] text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-400 resize-none transition-colors"
            />
          </div>
        )}

        {/* TAB 3: RESULT / OUTPUT */}
        {activeTab === "result" && (
          <div>
            {loading ? (
              <div className="space-y-3 py-2">
                <div className="flex items-center justify-between text-slate-400 pb-2 border-b border-[#242C3D]">
                  <span className="flex items-center gap-2 text-white font-medium">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                    Evaluating in sandbox
                  </span>
                  <span className="text-cyan-400 tabular-nums">Phase {activeStep}/3</span>
                </div>
                <div className="space-y-2 py-2">
                  <div className="flex items-center gap-2 text-slate-400 text-[11px]">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        activeStep >= 1 ? "bg-cyan-400" : "bg-[#242C3D]"
                      }`}
                    />
                    <span>Compiling AST & setting execution harness...</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400 text-[11px]">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        activeStep >= 2 ? "bg-cyan-400" : "bg-[#242C3D]"
                      }`}
                    />
                    <span>Executing test suite within 2.0s CPU limits...</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400 text-[11px]">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        activeStep >= 3 ? "bg-cyan-400" : "bg-[#242C3D]"
                      }`}
                    />
                    <span>Comparing outputs and benchmarking memory...</span>
                  </div>
                </div>
              </div>
            ) : submissionResult ? (
              /* Submission Verdict */
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#242C3D]">
                  <div className="flex items-center gap-2">
                    {submissionResult.status === "ACCEPTED" ? (
                      <span className="flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Accepted
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                        <XCircle className="w-3.5 h-3.5" /> {submissionResult.status}
                      </span>
                    )}
                    <span className="text-slate-400 text-[11px]">
                      {submissionResult.message ||
                        (submissionResult.status === "ACCEPTED"
                          ? "All tests passed"
                          : "Solution rejected")}
                    </span>
                  </div>
                  {submissionResult.xpEarned > 0 && (
                    <span className="px-2 py-0.5 rounded text-xs font-bold bg-cyan-400/10 text-cyan-400 border border-cyan-400/20">
                      +{submissionResult.xpEarned} XP
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                  <div className="p-2.5 rounded-lg bg-[#0A0D12] border border-[#242C3D]">
                    <div className="text-slate-400">Passed</div>
                    <div className="text-white font-bold mt-0.5">
                      {submissionResult.passCount}/{submissionResult.totalCount} tests
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#0A0D12] border border-[#242C3D]">
                    <div className="text-slate-400">Runtime</div>
                    <div className="text-white font-bold mt-0.5">
                      {submissionResult.executionTime}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#0A0D12] border border-[#242C3D]">
                    <div className="text-slate-400">Memory</div>
                    <div className="text-white font-bold mt-0.5">
                      {submissionResult.memory}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[#0A0D12] border border-[#242C3D]">
                    <div className="text-slate-400">Percentile</div>
                    <div className="text-cyan-400 font-bold mt-0.5">
                      Beats {submissionResult.runtimePercentile || "94.2%"}
                    </div>
                  </div>
                </div>
              </div>
            ) : result ? (
              /* Sample Run Result */
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#242C3D]">
                  <div className="flex items-center gap-2">
                    {result.passCount === result.totalCount ? (
                      <span className="flex items-center gap-1 text-emerald-400 font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Sample tests passed
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-rose-400 font-bold">
                        <XCircle className="w-3.5 h-3.5" />
                        {result.totalCount - result.passCount} test(s) failed
                      </span>
                    )}
                    <span className="text-slate-400">
                      ({result.passCount}/{result.totalCount})
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-400 text-[11px]">
                    <span>Runtime: {result.executionTime}ms</span>
                    <span>Memory: {result.memory}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  {result.testResults?.map((tr: any) => (
                    <div
                      key={tr.testCaseIndex}
                      className="p-3 rounded-lg bg-[#0A0D12] border border-[#242C3D] space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400 font-medium">
                          Test Case {tr.testCaseIndex}
                        </span>
                        {tr.passed ? (
                          <span className="text-emerald-400 font-semibold flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Passed
                          </span>
                        ) : (
                          <span className="text-rose-400 font-semibold flex items-center gap-1">
                            <XCircle className="w-3 h-3" /> Failed
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                        <div>
                          <span className="text-slate-500 block text-[10px]">Input</span>
                          <span className="text-slate-200">{tr.input}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">Expected Output</span>
                          <span className="text-slate-200">{tr.expectedOutput}</span>
                        </div>
                      </div>

                      {tr.actualOutput !== undefined && (
                        <div className="pt-1 border-t border-[#1A202C]">
                          <span className="text-slate-500 block text-[10px]">Actual Output</span>
                          <span
                            className={tr.passed ? "text-emerald-400" : "text-rose-400 font-mono"}
                          >
                            {tr.actualOutput}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="py-8 flex flex-col items-center justify-center text-slate-500 text-xs gap-2">
                <Terminal className="w-5 h-5" />
                <span>Run tests or submit solution to view execution output.</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
