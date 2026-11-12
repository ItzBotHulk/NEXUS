"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ProblemStatement } from "@/components/editor/ProblemStatement";
import { MonacoCodeEditor } from "@/components/editor/MonacoEditor";
import { ConsolePanel } from "@/components/editor/ConsolePanel";
import { Play, CheckCircle2, RotateCcw, ArrowLeft, Swords, Code2, AlertCircle, Trophy, Sparkles, Building2, Shield } from "lucide-react";
import { AntiCheatSentinel } from "@/lib/antiCheat";

const defaultTemplates: Record<string, string> = {
  javascript: `// Write your solution here\nfunction solution() {\n  \n}\n`,
  python: `# Write your solution here\ndef solution():\n    pass\n`,
  cpp: `#include <iostream>\nusing namespace std;\n\n// Write your solution here\n`,
  java: `public class Solution {\n    // Write your solution here\n}\n`,
  go: `package main\n\n// Write your solution here\n`,
};

interface TestCase {
  id?: string;
  input: string;
  expectedOutput: string;
  isHidden?: boolean;
  explanation?: string | null;
}

interface ProblemData {
  id: string;
  title: string;
  slug: string;
  difficulty: string;
  category: string;
  acceptanceRate: number;
  description: string;
  hints?: string[];
  starterCode?: Record<string, string>;
  testCases?: TestCase[];
}

export default function ProblemStudioPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const slug = (params?.id as string) || "";
  const contestId = searchParams.get("contest") || "";

  const [problem, setProblem] = useState<ProblemData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [contestData, setContestData] = useState<{ title: string; companyName: string } | null>(null);

  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState("");
  const [executing, setExecuting] = useState(false);
  const [runResult, setRunResult] = useState<any>(null);
  const [submissionResult, setSubmissionResult] = useState<any>(null);
  const sentinelRef = useRef<AntiCheatSentinel | null>(null);

  useEffect(() => {
    if (contestId) {
      const sentinel = new AntiCheatSentinel();
      sentinel.start(code.length);
      sentinelRef.current = sentinel;
      return () => {
        sentinel.stop();
      };
    }
  }, [contestId]);

  useEffect(() => {
    if (!slug) return;
    fetchProblemDetails(slug);
  }, [slug]);

  useEffect(() => {
    if (contestId) {
      fetch(`/api/company/challenges/${contestId}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.challenge) {
            setContestData({
              title: data.challenge.title,
              companyName: data.challenge.company?.name || "Verified Enterprise",
            });
          }
        })
        .catch(() => {});
    }
  }, [contestId]);

  const fetchProblemDetails = async (problemSlug: string) => {
    setLoading(true);
    setNotFound(false);
    setError(null);
    try {
      const res = await fetch(`/api/problems/${problemSlug}`);
      if (res.status === 404) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      if (!res.ok) {
        throw new Error("Failed to load problem details");
      }
      const data: ProblemData = await res.json();
      setProblem(data);

      const templates = data.starterCode || defaultTemplates;
      setCode(templates[language] || defaultTemplates[language] || "// Write code here");
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleLanguageChange = (newLang: string) => {
    setLanguage(newLang);
    const templates = problem?.starterCode || defaultTemplates;
    setCode(templates[newLang] || defaultTemplates[newLang] || "// Write code here");
    setRunResult(null);
    setSubmissionResult(null);
  };

  const handleResetCode = () => {
    const templates = problem?.starterCode || defaultTemplates;
    setCode(templates[language] || defaultTemplates[language] || "// Write code here");
    setRunResult(null);
    setSubmissionResult(null);
  };

  const handleRunCode = async () => {
    if (!problem) return;
    setExecuting(true);
    setSubmissionResult(null);

    const sampleTests = (problem.testCases || [])
      .filter((tc) => !tc.isHidden)
      .map((tc) => ({
        input: tc.input,
        expectedOutput: tc.expectedOutput,
      }));

    const testsToRun =
      sampleTests.length > 0
        ? sampleTests
        : [{ input: "sample_input", expectedOutput: "sample_output" }];

    try {
      const res = await fetch("/api/execution/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          language,
          testCases: testsToRun,
        }),
      });
      const data = await res.json();
      setRunResult(data);
    } catch (e) {
      console.error("Run error:", e);
    } finally {
      setExecuting(false);
    }
  };

  const handleSubmitSolution = async () => {
    if (!problem) return;
    setExecuting(true);
    setRunResult(null);
    try {
      const res = await fetch("/api/execution/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problemId: problem.id,
          slug: problem.slug,
          code,
          language,
          contestId: contestId || undefined,
          antiCheat: sentinelRef.current ? sentinelRef.current.getTelemetry() : undefined,
        }),
      });
      const data = await res.json();
      setSubmissionResult(data);
    } catch (e) {
      console.error("Submit error:", e);
    } finally {
      setExecuting(false);
    }
  };

  // 404 Not Found Page
  if (notFound) {
    return (
      <div className="h-[calc(100vh-8rem)] flex items-center justify-center p-4">
        <div className="glass-card p-8 rounded-2xl max-w-md w-full text-center space-y-4 border border-surface-border">
          <AlertCircle className="w-12 h-12 text-rose-400 mx-auto" />
          <h2 className="text-xl font-bold text-white">Problem Not Found</h2>
          <p className="text-xs text-slate-400">
            No competitive problem with slug <strong className="text-slate-200 font-mono">&quot;{slug}&quot;</strong> exists in the NEXUS problem bank.
          </p>
          <div className="pt-2">
            <Link
              href="/problems"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-nexus-blue hover:opacity-90 transition-all shadow-glow-blue"
            >
              <ArrowLeft className="w-4 h-4" /> Return to Problem Bank
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Loading Skeletons
  if (loading) {
    return (
      <div className="h-[calc(100vh-6rem)] flex flex-col space-y-4 animate-pulse">
        <div className="h-10 w-64 bg-surface-border/40 rounded-xl" />
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-0">
          <div className="lg:col-span-5 bg-surface-border/20 rounded-2xl border border-surface-border/40 p-6 space-y-4">
            <div className="h-6 w-3/4 bg-surface-border/40 rounded" />
            <div className="h-4 w-1/3 bg-surface-border/40 rounded" />
            <div className="space-y-2 pt-4">
              <div className="h-3 w-full bg-surface-border/30 rounded" />
              <div className="h-3 w-5/6 bg-surface-border/30 rounded" />
              <div className="h-3 w-4/6 bg-surface-border/30 rounded" />
            </div>
          </div>
          <div className="lg:col-span-7 bg-surface-border/20 rounded-2xl border border-surface-border/40 flex flex-col p-4">
            <div className="h-8 w-48 bg-surface-border/40 rounded mb-4" />
            <div className="flex-1 bg-surface-border/10 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !problem) {
    return (
      <div className="p-8 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-rose-400 mx-auto" />
        <div className="text-sm text-slate-300">{error || "Failed to load problem"}</div>
        <button
          onClick={() => fetchProblemDetails(slug)}
          className="px-4 py-2 rounded-xl bg-nexus-purple text-xs font-bold text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col space-y-4">
      {/* Contest Context Banner */}
      {contestId && contestData && (
        <div className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-nexus-purple/20 via-nexus-blue/20 to-emerald-500/10 border border-nexus-purple/30 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400 animate-pulse" />
            <span className="text-white font-bold">
              Contest Mode: <span className="text-nexus-cyan">{contestData.title}</span> ({contestData.companyName})
            </span>
          </div>
          <Link
            href={`/opportunities/contest/${contestId}`}
            className="text-[11px] font-bold text-nexus-purpleGlow hover:underline flex items-center gap-1 font-mono"
          >
            ← Return to Contest Scoreboard
          </Link>
        </div>
      )}

      {/* Studio Top Control Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-surface-border">
        <div className="flex items-center gap-3">
          <Link
            href={contestId ? `/opportunities/contest/${contestId}` : "/problems"}
            className="p-2 rounded-xl bg-surface-card hover:bg-surface-hover border border-surface-border text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-base font-bold text-white flex items-center gap-2">
              <Code2 className="w-4 h-4 text-nexus-purpleGlow" /> {problem.title}
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  problem.difficulty === "HARD"
                    ? "bg-rose-500/20 text-rose-400"
                    : problem.difficulty === "MEDIUM"
                    ? "bg-amber-500/20 text-amber-400"
                    : "bg-emerald-500/20 text-emerald-400"
                }`}
              >
                {problem.difficulty}
              </span>
            </h1>
          </div>
        </div>

        {/* Right Studio Controls */}
        <div className="flex items-center gap-3">
          {contestId && (
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-mono font-bold text-emerald-400">
              <Shield className="w-3 h-3 text-emerald-400" /> Sentinel Active
            </span>
          )}

          {/* Language Switcher */}
          <select
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-surface-card border border-surface-border text-xs text-white font-mono font-bold focus:outline-none focus:border-nexus-purple transition-all"
          >
            <option value="javascript">JavaScript (Node.js)</option>
            <option value="python">Python 3</option>
            <option value="cpp">C++ (GCC)</option>
            <option value="java">Java 21</option>
            <option value="go">Go 1.23</option>
          </select>

          {/* Reset Starter Code */}
          <button
            onClick={handleResetCode}
            title="Reset code template"
            className="p-2 rounded-xl bg-surface-card hover:bg-surface-hover border border-surface-border text-slate-400 hover:text-white transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* Run Code Button */}
          <button
            onClick={handleRunCode}
            disabled={executing}
            className="px-4 py-1.5 rounded-xl text-xs font-bold text-slate-200 bg-surface-card hover:bg-surface-hover border border-surface-border flex items-center gap-1.5 transition-all disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5 fill-current text-nexus-cyan" />
            {executing && !submissionResult ? "Running..." : "Run"}
          </button>

          {/* Submit Solution Button */}
          <button
            onClick={handleSubmitSolution}
            disabled={executing}
            className="px-5 py-1.5 rounded-xl text-xs font-extrabold text-white bg-gradient-to-r from-nexus-purple to-nexus-blue hover:opacity-95 shadow-glow-purple flex items-center gap-1.5 transition-all hover:scale-105 disabled:opacity-50"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
            {executing && !runResult ? "Evaluating..." : contestId ? "Submit to Contest" : "Submit"}
          </button>
        </div>
      </div>

      {/* Main Dual Workspace Grid */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-0 overflow-hidden">
        {/* Left Problem Info (5 Cols) */}
        <div className="lg:col-span-5 h-full overflow-hidden">
          <ProblemStatement
            problem={{
              title: problem.title,
              difficulty: problem.difficulty,
              category: problem.category,
              description: problem.description,
              hints: problem.hints,
              acceptanceRate: `${problem.acceptanceRate || 50}%`,
            }}
          />
        </div>

        {/* Right Monaco Studio & Console Panel (7 Cols) */}
        <div className="lg:col-span-7 h-full flex flex-col gap-3 min-h-0 overflow-hidden">
          {/* Monaco Code Editor Frame */}
          <div className="flex-1 min-h-0 rounded-xl overflow-hidden border border-surface-border glass-card">
            <MonacoCodeEditor
              value={code}
              language={language}
              onChange={(newVal) => {
                const text = newVal || "";
                setCode(text);
                sentinelRef.current?.recordContentChange(text);
              }}
            />
          </div>

          {/* Bottom Execution Console Output Panel */}
          <div className="h-56 shrink-0 rounded-xl overflow-hidden border border-surface-border glass-card">
            <ConsolePanel
              result={runResult}
              loading={executing}
              submissionResult={submissionResult}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
