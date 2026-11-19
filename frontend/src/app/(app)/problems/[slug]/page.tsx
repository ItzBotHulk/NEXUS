"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ProblemStatement } from "@/components/editor/ProblemStatement";
import { MonacoCodeEditor } from "@/components/editor/MonacoEditor";
import { ConsolePanel } from "@/components/editor/ConsolePanel";
import {
  Play,
  CheckCircle2,
  RotateCcw,
  ArrowLeft,
  Code2,
  AlertCircle,
  Trophy,
  Shield,
  Share2,
  Check,
  Maximize2,
  Minimize2,
  Sparkles,
  Swords,
  Bookmark,
  BookmarkCheck,
  Users,
  Copy,
  Sliders,
  Send,
} from "lucide-react";
import { LoadingState, EmptyState, ErrorState, Badge } from "@/components/ui";

const defaultTemplates: Record<string, string> = {
  typescript: `function solution(): void {\n  // Write your solution here\n}\n`,
  javascript: `function solution() {\n  // Write your solution here\n}\n`,
  python: `# Write your solution here\ndef solution():\n    pass\n`,
  cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\n\n// Write your solution here\n`,
  java: `public class Solution {\n    // Write your solution here\n}\n`,
  go: `package main\n\n// Write your solution here\n`,
  rust: `impl Solution {\n    // Write your solution here\n}\n`,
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
  solutionExplanation?: string | null;
  starterCode?: Record<string, string>;
  testCases?: TestCase[];
  userSubmissions?: Array<{
    id: string;
    status: string;
    language: string;
    executionTime: number;
    memory: number;
    createdAt: string;
    code?: string;
  }>;
}

export default function ProblemStudioPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();

  const slug = (params?.slug as string) || (params?.id as string) || "";
  const contestId = searchParams.get("contest") || "";

  const [problem, setProblem] = useState<ProblemData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Editor controls
  const [language, setLanguage] = useState("typescript");
  const [code, setCode] = useState("");
  const [fontSize, setFontSize] = useState<number>(14);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSavedToast, setIsSavedToast] = useState(false);

  // Execution states
  const [executing, setExecuting] = useState(false);
  const [runResult, setRunResult] = useState<any>(null);
  const [submissionResult, setSubmissionResult] = useState<any>(null);
  const [customInput, setCustomInput] = useState("");

  // Connected states
  const [isStarred, setIsStarred] = useState(false);
  const [copiedDuel, setCopiedDuel] = useState(false);
  const [sharedCardToast, setSharedCardToast] = useState(false);

  // Resizable split pane state
  const [leftWidthPercent, setLeftWidthPercent] = useState<number>(44);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const newWidth = ((e.clientX - rect.left) / rect.width) * 100;
      if (newWidth >= 25 && newWidth <= 75) {
        setLeftWidthPercent(newWidth);
      }
    },
    [isDragging]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    } else {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    }
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);

  // Load problem details by slug
  useEffect(() => {
    if (!slug) return;
    fetchProblemDetails(slug);
  }, [slug]);

  // Check bookmark status
  useEffect(() => {
    try {
      const saved = localStorage.getItem("nexus:bookmarked_problems");
      if (saved) {
        const set = new Set(JSON.parse(saved));
        setIsStarred(set.has(slug));
      }
    } catch {}
  }, [slug]);

  const toggleBookmark = () => {
    setIsStarred((prev) => {
      const next = !prev;
      try {
        const saved = localStorage.getItem("nexus:bookmarked_problems");
        const set = new Set(saved ? JSON.parse(saved) : []);
        if (next) set.add(slug);
        else set.delete(slug);
        localStorage.setItem("nexus:bookmarked_problems", JSON.stringify(Array.from(set)));
      } catch {}
      return next;
    });
  };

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
        throw new Error("Failed to load problem data");
      }
      const data: ProblemData = await res.json();
      setProblem(data);

      // Auto-load draft from localStorage or fallback to starter template
      const savedCode = localStorage.getItem(`nexus:code:${data.slug}:${language}`);
      if (savedCode) {
        setCode(savedCode);
      } else {
        const template = data.starterCode?.[language] || defaultTemplates[language] || "";
        setCode(template);
      }
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Failed to load problem studio");
    } finally {
      setLoading(false);
    }
  };

  // Switch language handler: loads language-specific saved draft or template
  const handleLanguageChange = (newLang: string) => {
    setLanguage(newLang);
    if (!problem) return;
    const savedCode = localStorage.getItem(`nexus:code:${problem.slug}:${newLang}`);
    if (savedCode) {
      setCode(savedCode);
    } else {
      const template = problem.starterCode?.[newLang] || defaultTemplates[newLang] || "";
      setCode(template);
    }
  };

  // Code editor change handler: persists draft to local storage
  const handleCodeChange = (newCode: string | undefined) => {
    const val = newCode || "";
    setCode(val);
    if (problem?.slug) {
      try {
        localStorage.setItem(`nexus:code:${problem.slug}:${language}`, val);
      } catch {}
    }
  };

  // Reset code handler
  const handleResetCode = () => {
    if (!problem) return;
    const template = problem.starterCode?.[language] || defaultTemplates[language] || "";
    setCode(template);
    try {
      localStorage.setItem(`nexus:code:${problem.slug}:${language}`, template);
    } catch {}
  };

  // Manual save shortcut indicator
  const triggerSaveDraft = () => {
    if (problem?.slug) {
      try {
        localStorage.setItem(`nexus:code:${problem.slug}:${language}`, code);
        setIsSavedToast(true);
        setTimeout(() => setIsSavedToast(false), 2000);
      } catch {}
    }
  };

  // Keyboard Shortcuts: Ctrl+Enter (Run), Ctrl+S (Save)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        handleRunCode();
      } else if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        triggerSaveDraft();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [code, language, problem]);

  // Execute Sample Run
  const handleRunCode = async () => {
    if (!problem || executing) return;
    setExecuting(true);
    setRunResult(null);
    setSubmissionResult(null);

    const testCasesToRun =
      problem.testCases && problem.testCases.filter((tc) => !tc.isHidden).length > 0
        ? problem.testCases.filter((tc) => !tc.isHidden)
        : [{ input: "sample_input", expectedOutput: "sample_output" }];

    try {
      const res = await fetch("/api/execution/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          language,
          testCases: testCasesToRun,
        }),
      });

      const data = await res.json();
      setRunResult(data);
    } catch (err: any) {
      console.error(err);
      setRunResult({
        status: "RUNTIME_ERROR",
        passCount: 0,
        totalCount: testCasesToRun.length,
        executionTime: 0,
        memory: "0 MB",
        testResults: [
          {
            testCaseIndex: 1,
            input: testCasesToRun[0]?.input || "",
            expectedOutput: testCasesToRun[0]?.expectedOutput || "",
            actualOutput: "",
            passed: false,
            verdict: "RUNTIME_ERROR",
            executionTimeMs: 0,
            memoryMb: 0,
            error: err.message || "Execution failed",
          },
        ],
      });
    } finally {
      setExecuting(false);
    }
  };

  // Run Custom Testcase
  const handleRunCustom = async () => {
    if (!problem || executing || !customInput.trim()) return;
    setExecuting(true);
    setRunResult(null);
    setSubmissionResult(null);

    const customTestCase = [{ input: customInput.trim(), expectedOutput: "Custom Run" }];

    try {
      const res = await fetch("/api/execution/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          language,
          testCases: customTestCase,
        }),
      });

      const data = await res.json();
      setRunResult(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setExecuting(false);
    }
  };

  // Execute Full Submission (Hidden Sandboxed Tests)
  const handleSubmitCode = async () => {
    if (!problem || executing) return;
    setExecuting(true);
    setSubmissionResult(null);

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
        }),
      });

      const data = await res.json();
      setSubmissionResult(data);

      // Refresh problem to reflect updated user submissions
      if (res.ok) {
        fetchProblemDetails(problem.slug);
      }
    } catch (err: any) {
      console.error(err);
      setSubmissionResult({
        status: "RUNTIME_ERROR",
        message: err.message || "Failed to submit code",
        passCount: 0,
        totalCount: problem.testCases?.length || 1,
        executionTime: "0 ms",
        memory: "0 MB",
        xpEarned: 0,
      });
    } finally {
      setExecuting(false);
    }
  };

  // Connected Feature: Challenge Friend
  const handleChallengeFriend = () => {
    const duelUrl = `${window.location.origin}/battle?problem=${problem?.slug || slug}`;
    navigator.clipboard.writeText(duelUrl);
    setCopiedDuel(true);
    setTimeout(() => setCopiedDuel(false), 2500);
  };

  // Connected Feature: Share Card to Channel
  const handleShareCard = () => {
    setSharedCardToast(true);
    setTimeout(() => setSharedCardToast(false), 3000);
  };

  // 404 Not Found State
  if (notFound) {
    return (
      <div className="h-full flex items-center justify-center p-6 font-sans">
        <EmptyState
          icon={AlertCircle}
          title="Problem Not Found"
          description={`The requested problem slug "${slug}" does not exist in the CodeQuest problem repository.`}
          action={{
            label: "Browse All Problems",
            onClick: () => router.push("/problems"),
          }}
        />
      </div>
    );
  }

  // Loading State
  if (loading) {
    return (
      <div className="h-full flex items-center justify-center p-6">
        <LoadingState variant="spinner" label="Initializing Problem Studio..." />
      </div>
    );
  }

  // Error State
  if (error || !problem) {
    return (
      <div className="h-full flex items-center justify-center p-6">
        <ErrorState message={error || "Failed to load problem"} onRetry={() => fetchProblemDetails(slug)} />
      </div>
    );
  }

  const diffVariant =
    problem.difficulty.toUpperCase() === "HARD"
      ? "hard"
      : problem.difficulty.toUpperCase() === "MEDIUM"
      ? "medium"
      : "easy";

  return (
    <div
      className={`h-[calc(100vh-3.5rem)] flex flex-col bg-[#0A0D12] text-[#EEF1F5] font-sans overflow-hidden select-none ${
        isFullscreen ? "fixed inset-0 z-50 bg-[#0A0D12]" : ""
      }`}
    >
      {/* 
        1. Problem Studio Top Header Bar 
      */}
      <header className="h-12 border-b border-[#1E2638] bg-[#12161F] px-4 flex items-center justify-between shrink-0 text-xs">
        {/* Left: Back button + Title + Badges + Connected actions */}
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/problems"
            className="flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors shrink-0 font-medium"
            title="Back to problems bank"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Problems</span>
          </Link>

          <span className="text-[#2B3547]">/</span>

          <span className="font-bold text-white tracking-tight truncate max-w-[200px] sm:max-w-xs md:max-w-md">
            {problem.title}
          </span>

          <Badge variant={diffVariant} size="sm">
            {problem.difficulty}
          </Badge>

          {/* Bookmark Button */}
          <button
            type="button"
            onClick={toggleBookmark}
            className={`p-1 rounded hover:bg-[#181C26] transition-colors ${
              isStarred ? "text-amber-400" : "text-slate-400 hover:text-white"
            }`}
            title={isStarred ? "Remove bookmark" : "Bookmark problem"}
          >
            {isStarred ? (
              <BookmarkCheck className="w-4 h-4 fill-amber-400/20" />
            ) : (
              <Bookmark className="w-4 h-4" />
            )}
          </button>

          {/* Connected Presence Indicator */}
          <div className="hidden lg:flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#181C26] border border-[#1E2638] text-[11px] font-mono text-cyan-400">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            <span>3 peers solving now</span>
          </div>
        </div>

        {/* Right: Connected Actions + Run / Submit Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Challenge Friend */}
          <button
            type="button"
            onClick={handleChallengeFriend}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#181C26] hover:bg-fuchsia-950/50 border border-[#1E2638] hover:border-fuchsia-800/40 text-xs font-medium text-slate-300 hover:text-fuchsia-300 transition-colors"
            title="Invite a friend to duel on this problem"
          >
            <Swords className="w-3.5 h-3.5 text-fuchsia-400" />
            <span>{copiedDuel ? "Link Copied!" : "1v1 Duel"}</span>
          </button>

          {/* Share to Channel */}
          <button
            type="button"
            onClick={handleShareCard}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#181C26] hover:bg-[#202636] border border-[#1E2638] text-xs font-medium text-slate-300 hover:text-white transition-colors"
            title="Share interactive snippet card to community channel"
          >
            <Share2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>{sharedCardToast ? "Card Shared!" : "Share Card"}</span>
          </button>

          {/* Draft Saved indicator */}
          {isSavedToast && (
            <span className="hidden md:inline text-[11px] font-mono text-emerald-400 animate-in fade-in">
              ✓ Saved
            </span>
          )}

          {/* Secondary Action: RUN */}
          <button
            type="button"
            onClick={handleRunCode}
            disabled={executing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#181C26] hover:bg-[#242C3D] border border-[#2B3547] text-xs font-semibold text-white transition-colors disabled:opacity-40"
            title="Run sample test cases (Ctrl+Enter)"
          >
            <Play className="w-3.5 h-3.5 fill-white text-white" />
            <span>Run</span>
          </button>

          {/* Primary Action: SUBMIT */}
          <button
            type="button"
            onClick={handleSubmitCode}
            disabled={executing}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-colors disabled:opacity-40 shadow-sm"
            title="Submit solution against full test suite"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Submit</span>
          </button>

          {/* Fullscreen Toggle */}
          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#181C26] transition-colors"
            title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* 
        2. Resizable 2-Pane Main Studio Body 
      */}
      <div ref={containerRef} className="flex-1 flex overflow-hidden p-2 gap-2 relative">
        {/* Left Pane: Problem Statement / Hints / Editorial / Submissions */}
        <div
          style={{ width: `${leftWidthPercent}%` }}
          className="h-full flex flex-col min-w-[280px] overflow-hidden"
        >
          <ProblemStatement
            problem={problem}
            onLoadCode={(loadedCode, loadedLang) => {
              setLanguage(loadedLang);
              setCode(loadedCode);
            }}
          />
        </div>

        {/* Resizer Handle */}
        <div
          onMouseDown={handleMouseDown}
          className="w-1.5 h-full bg-[#1E2638] hover:bg-cyan-400 cursor-col-resize rounded-full transition-colors flex items-center justify-center group shrink-0 select-none"
          title="Drag to resize panes"
        >
          <div className="w-0.5 h-6 bg-slate-500 group-hover:bg-cyan-200 rounded-full" />
        </div>

        {/* Right Pane: Editor & Bottom Testcase Console */}
        <div
          style={{ width: `${100 - leftWidthPercent}%` }}
          className="h-full flex flex-col min-w-[320px] gap-2 overflow-hidden"
        >
          {/* Editor Container (Top half) */}
          <div className="flex-1 flex flex-col bg-[#12161F] border border-[#1E2638] rounded-xl overflow-hidden min-h-[220px]">
            {/* Editor Controls Bar */}
            <div className="h-10 border-b border-[#1E2638] px-3 bg-[#0E131F] flex items-center justify-between shrink-0 text-xs">
              <div className="flex items-center gap-2">
                {/* Language Switcher (7 Languages) */}
                <select
                  value={language}
                  onChange={(e) => handleLanguageChange(e.target.value)}
                  className="px-2.5 py-1 rounded-md bg-[#161C27] border border-[#2B3547] text-xs font-mono text-cyan-400 font-semibold focus:outline-none focus:border-cyan-400"
                >
                  <option value="typescript">TypeScript</option>
                  <option value="python">Python 3</option>
                  <option value="javascript">JavaScript</option>
                  <option value="java">Java 15</option>
                  <option value="cpp">C++ 20</option>
                  <option value="go">Go 1.16</option>
                  <option value="rust">Rust</option>
                </select>

                {/* Font Size Selector */}
                <select
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="px-2 py-1 rounded-md bg-[#161C27] border border-[#2B3547] text-xs font-mono text-slate-300 focus:outline-none"
                  title="Editor font size"
                >
                  <option value={12}>12px</option>
                  <option value={14}>14px</option>
                  <option value={16}>16px</option>
                </select>
              </div>

              {/* Reset Code */}
              <button
                type="button"
                onClick={handleResetCode}
                className="flex items-center gap-1 px-2.5 py-1 rounded text-slate-400 hover:text-white hover:bg-[#181C26] transition-colors"
                title="Reset to starter template"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            </div>

            {/* Monaco Editor Component */}
            <div className="flex-1 w-full overflow-hidden">
              <MonacoCodeEditor
                language={language}
                value={code}
                onChange={handleCodeChange}
                theme="vs-dark"
              />
            </div>
          </div>

          {/* Bottom Console Drawer (Bottom half) */}
          <div className="h-60 shrink-0 overflow-hidden">
            <ConsolePanel
              result={runResult}
              loading={executing}
              submissionResult={submissionResult}
              testCases={problem.testCases || []}
              customInput={customInput}
              onCustomInputChange={setCustomInput}
              onRunCustom={handleRunCustom}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
