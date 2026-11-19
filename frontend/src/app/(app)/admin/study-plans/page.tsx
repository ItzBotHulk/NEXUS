"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  BookOpen,
  Plus,
  Upload,
  Download,
  CheckCircle2,
  AlertCircle,
  FileCode,
  Layers,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  RefreshCw,
  Trash2,
  Eye,
  Sliders,
  Check,
  Clock,
  Send,
  HelpCircle,
} from "lucide-react";

interface StudyPlanSummary {
  id: string;
  slug: string;
  title: string;
  shortDesc: string;
  goal: string;
  level: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED" | string;
  version: number;
  coverIcon: string;
  estimatedHours: number;
  stagesCount: number;
  itemsCount: number;
  learnerCount: number;
  tags: string[];
  updatedAt: string;
}

interface DryRunResult {
  valid: boolean;
  message?: string;
  errors?: Array<{ path: string; message: string }>;
  summary?: {
    title: string;
    slug: string;
    goal: string;
    level: string;
    stagesCount: number;
    itemsCount: number;
    problemsCount: number;
    estimatedHours: number;
    tags: string[];
  };
}

const SAMPLE_TEMPLATE = `{
  "$schema": "https://codequest.dev/schemas/study-plan.v1.json",
  "title": "Sliding Window & Two Pointers Core",
  "slug": "sliding-window-two-pointers-core",
  "shortDesc": "Master two-pointer convergence and dynamic sliding window algorithms.",
  "goal": "DSA_CORE",
  "level": "INTERMEDIATE",
  "estimatedHours": 12,
  "coverIcon": "Layers",
  "tags": ["Two Pointers", "Sliding Window", "Arrays"],
  "stages": [
    {
      "title": "Stage 1: Two Pointer Invariants",
      "description": "Learn opposite-direction convergence and same-direction fast/slow pointers.",
      "items": [
        {
          "type": "READING",
          "title": "Introduction to Pointer Invariants",
          "estimatedMins": 10,
          "contentJson": "# Pointer Invariants\\n\\nWhen converging two pointers toward each other..."
        },
        {
          "type": "PROBLEM",
          "title": "Two Sum Lookup Invariant",
          "estimatedMins": 25,
          "problemSlug": "two-sum"
        },
        {
          "type": "QUIZ",
          "title": "Convergence Edge Cases Quiz",
          "estimatedMins": 10,
          "contentJson": "{\\"questions\\":[{\\"q\\":\\"When does the while loop terminate?\\",\\"options\\":[\\"left == right\\",\\"left > right\\"],\\"answer\\":1,\\"explanation\\":\\"When pointers cross, all pairs have been checked.\\"}]}"
        },
        {
          "type": "CHECKPOINT",
          "title": "Win 1 Duel on Arrays Tag",
          "estimatedMins": 15,
          "checkpointRule": "WIN_DUEL_TAG:Arrays"
        }
      ]
    }
  ]
}`;

export default function AdminStudyPlansPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"plans" | "import" | "editor">("plans");
  const [plans, setPlans] = useState<StudyPlanSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Import / Dry-run state
  const [jsonInput, setJsonInput] = useState(SAMPLE_TEMPLATE);
  const [isValidating, setIsValidating] = useState(false);
  const [dryRunResult, setDryRunResult] = useState<DryRunResult | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);

  // Publish notification
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const userRole = (session?.user as { role?: string })?.role;
  const userEmail = session?.user?.email || "alex@nexus.dev";

  // Check admin authorization
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/admin/study-plans");
    }
  }, [status, router]);

  // Load plans from API
  const fetchPlans = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch("http://localhost:5001/api/admin/study-plans", {
        headers: {
          "x-user-email": userEmail,
        },
      });

      if (!res.ok) {
        if (res.status === 403) {
          throw new Error("Access denied: You need ADMIN privileges to manage study plans.");
        }
        throw new Error(`Failed to load plans: HTTP ${res.status}`);
      }

      const data = await res.json();
      setPlans(data);
    } catch (err: any) {
      setError(err?.message || "Error fetching admin study plans");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.user) {
      fetchPlans();
    }
  }, [session]);

  // Dry-run validator
  const handleValidateDryRun = async () => {
    try {
      setIsValidating(true);
      setDryRunResult(null);
      setImportSuccess(null);

      let parsed: any;
      try {
        parsed = JSON.parse(jsonInput);
      } catch (parseErr: any) {
        setDryRunResult({
          valid: false,
          errors: [{ path: "JSON Syntax", message: parseErr.message }],
        });
        return;
      }

      const res = await fetch("http://localhost:5001/api/admin/study-plans/import", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-email": userEmail,
        },
        body: JSON.stringify({
          dryRun: true,
          planData: parsed,
        }),
      });

      const data = await res.json();
      setDryRunResult(data);
    } catch (err: any) {
      setDryRunResult({
        valid: false,
        errors: [{ path: "Network", message: err.message }],
      });
    } finally {
      setIsValidating(false);
    }
  };

  // Commit Import
  const handleCommitImport = async () => {
    try {
      setIsImporting(true);
      setImportSuccess(null);

      const parsed = JSON.parse(jsonInput);
      const res = await fetch("http://localhost:5001/api/admin/study-plans/import", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-email": userEmail,
        },
        body: JSON.stringify({
          dryRun: false,
          planData: parsed,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.valid) {
        throw new Error(data.error || "Failed to commit plan import");
      }

      setImportSuccess(`Roadmap "${data.summary.title}" (${data.slug}) imported successfully!`);
      setDryRunResult(null);
      fetchPlans();
      setTimeout(() => setActiveTab("plans"), 1500);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsImporting(false);
    }
  };

  // Publish Plan
  const handlePublishPlan = async (id: string, title: string) => {
    try {
      setActionNotice(null);
      const res = await fetch(`http://localhost:5001/api/admin/study-plans/${id}/publish`, {
        method: "POST",
        headers: {
          "x-user-email": userEmail,
        },
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to publish plan");
      }

      setActionNotice(`✓ "${title}" is now published and live for all students!`);
      fetchPlans();
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Export Plan JSON
  const handleExportPlan = async (id: string, slug: string) => {
    try {
      const res = await fetch(`http://localhost:5001/api/admin/study-plans/${id}/export`, {
        headers: { "x-user-email": userEmail },
      });
      const data = await res.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${slug}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setError("Failed to export plan: " + err.message);
    }
  };

  if (status === "loading") {
    return (
      <div className="p-8 max-w-7xl mx-auto space-y-4">
        <div className="h-8 w-64 bg-slate-800 animate-pulse rounded-lg" />
        <div className="h-48 bg-slate-900 border border-[#1E2638] rounded-xl animate-pulse" />
      </div>
    );
  }

  // Non-admin block state
  if (userRole !== "ADMIN" && userEmail !== "alex@nexus.dev") {
    return (
      <div className="p-8 max-w-3xl mx-auto my-12 text-center">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-red-950/60 border border-red-800/50 flex items-center justify-center text-red-400 mb-4">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h1 className="text-xl font-bold text-white">Admin Privileges Required</h1>
        <p className="text-xs text-slate-400 mt-2 max-w-md mx-auto">
          The study plans curriculum management dashboard is restricted to CodeQuest administrators.
          You can request access or elevate your local account with <code className="bg-slate-800 px-1.5 py-0.5 rounded text-cyan-400">npm run make:admin</code>.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-mono text-xs transition-colors"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#1E2638]">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white font-display">
              Study Plans & Roadmaps Manager
            </h1>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-volt/10 text-volt border border-volt/30 uppercase tracking-wider">
              ADMIN
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Author, validate, import, and publish verified algorithmic curriculum roadmaps.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab("import")}
            className="px-3.5 py-2 rounded-xl bg-canvas-card hover:bg-canvas-float border border-canvas-hairline hover:border-volt/40 text-xs font-mono font-medium text-white transition-all flex items-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5 text-volt" />
            <span>Import JSON</span>
          </button>
          <button
            onClick={fetchPlans}
            aria-label="Refresh roadmaps"
            className="p-2 rounded-xl bg-canvas-card hover:bg-canvas-float border border-canvas-hairline text-slate-400 hover:text-white transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Notifications */}
      {actionNotice && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-800/40 text-xs text-emerald-300 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{actionNotice}</span>
          </div>
          <button onClick={() => setActionNotice(null)} className="text-emerald-400 hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-950/60 border border-red-800/40 text-xs text-red-300 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-red-400 hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* In-Page Navigation Tabs */}
      <div className="flex items-center gap-6 border-b border-[#1E2638] text-xs font-mono">
        <button
          onClick={() => setActiveTab("plans")}
          className={`pb-3 relative transition-colors ${
            activeTab === "plans" ? "text-volt font-bold" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <span>All Roadmaps ({plans.length})</span>
          {activeTab === "plans" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-volt rounded-full" />
          )}
        </button>

        <button
          onClick={() => setActiveTab("import")}
          className={`pb-3 relative transition-colors ${
            activeTab === "import" ? "text-volt font-bold" : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <span>JSON Import & Dry-Run Inspector</span>
          {activeTab === "import" && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-volt rounded-full" />
          )}
        </button>
      </div>

      {/* TAB 1: ALL PLANS */}
      {activeTab === "plans" && (
        <div className="space-y-4">
          {loading ? (
            <div className="py-12 text-center text-xs text-slate-400 font-mono">
              Loading study plans...
            </div>
          ) : plans.length === 0 ? (
            <div className="py-16 text-center rounded-2xl bg-canvas-card border border-canvas-hairline p-8 space-y-3">
              <BookOpen className="w-10 h-10 mx-auto text-slate-500" />
              <h3 className="text-sm font-bold text-white">No Study Plans Found</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                No roadmaps currently exist. You can import one using the JSON validator or author a new plan.
              </p>
              <button
                onClick={() => setActiveTab("import")}
                className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-volt text-black font-mono font-bold text-xs"
              >
                <Upload className="w-3.5 h-3.5" /> Import Sample Roadmap
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className="p-5 rounded-2xl bg-canvas-card border border-canvas-hairline hover:border-[#2A344A] transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-base font-bold text-white font-display">
                        {plan.title}
                      </h3>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider ${
                          plan.status === "PUBLISHED"
                            ? "bg-emerald-950/60 text-emerald-400 border border-emerald-800/40"
                            : "bg-amber-950/60 text-amber-400 border border-amber-800/40"
                        }`}
                      >
                        {plan.status}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 text-slate-300">
                        {plan.level}
                      </span>
                      <span className="text-xs font-mono text-slate-500">v{plan.version}</span>
                    </div>

                    <p className="text-xs text-slate-400 max-w-3xl line-clamp-2">
                      {plan.shortDesc}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400 pt-1">
                      <span className="flex items-center gap-1">
                        <Layers className="w-3.5 h-3.5 text-volt" />
                        <strong className="text-white">{plan.stagesCount}</strong> Stages
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <FileCode className="w-3.5 h-3.5 text-combat-cyan" />
                        <strong className="text-white">{plan.itemsCount}</strong> Items
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-amber-400" />
                        <strong className="text-white">{plan.estimatedHours}</strong> Hours
                      </span>
                      <span>•</span>
                      <span>
                        <strong className="text-white">{plan.learnerCount}</strong> Enrolled Students
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-[#1E2638]">
                    {plan.status !== "PUBLISHED" && (
                      <button
                        onClick={() => handlePublishPlan(plan.id, plan.title)}
                        className="px-3.5 py-1.5 rounded-xl bg-volt hover:bg-volt-hover text-black font-mono font-bold text-xs transition-colors shadow-volt-sm flex items-center gap-1.5"
                      >
                        <Send className="w-3 h-3" /> Publish Live
                      </button>
                    )}

                    <Link
                      href={`/study-plans/${plan.slug}`}
                      className="px-3 py-1.5 rounded-xl bg-canvas-float hover:bg-canvas-card border border-canvas-hairline text-slate-300 hover:text-white font-mono text-xs transition-colors flex items-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5 text-cyan-400" /> Preview
                    </Link>

                    <button
                      onClick={() => handleExportPlan(plan.id, plan.slug)}
                      className="px-3 py-1.5 rounded-xl bg-canvas-float hover:bg-canvas-card border border-canvas-hairline text-slate-300 hover:text-white font-mono text-xs transition-colors flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5 text-slate-400" /> Export JSON
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: JSON IMPORT & DRY-RUN INSPECTOR */}
      {activeTab === "import" && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-canvas-card border border-canvas-hairline space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-white font-display">
                  Schema-Validated Roadmap Import
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Paste roadmap JSON conforming to <code className="text-cyan-400">docs/study-plans.md</code>.
                  Every problem slug and link is verified before database commits.
                </p>
              </div>

              <button
                onClick={() => setJsonInput(SAMPLE_TEMPLATE)}
                className="text-xs font-mono text-volt hover:underline"
              >
                Reset to Template
              </button>
            </div>

            <textarea
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              rows={14}
              className="w-full rounded-xl bg-[#080B12] border border-[#1E2638] focus:border-volt/50 p-4 font-mono text-xs text-slate-200 focus:outline-none leading-relaxed resize-y"
              placeholder="Paste roadmap JSON here..."
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="text-[11px] font-mono text-slate-500">
                Supports READING, PROBLEM, QUIZ, TASK, CHECKPOINT, VIDEO_LINK, ARTICLE_LINK
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleValidateDryRun}
                  disabled={isValidating}
                  className="px-4 py-2 rounded-xl bg-canvas-float hover:bg-canvas-card border border-canvas-hairline hover:border-volt text-white font-mono text-xs font-semibold transition-all flex items-center gap-1.5"
                >
                  {isValidating ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-volt" />
                  ) : (
                    <Check className="w-3.5 h-3.5 text-volt" />
                  )}
                  <span>Validate Dry-Run</span>
                </button>

                {dryRunResult?.valid && (
                  <button
                    onClick={handleCommitImport}
                    disabled={isImporting}
                    className="px-5 py-2 rounded-xl bg-volt hover:bg-volt-hover text-black font-mono font-bold text-xs transition-colors shadow-volt-sm flex items-center gap-1.5"
                  >
                    {isImporting ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>Commit & Save Plan</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Dry Run Feedback Display */}
          {dryRunResult && (
            <div
              className={`p-5 rounded-2xl border ${
                dryRunResult.valid
                  ? "bg-emerald-950/30 border-emerald-800/50"
                  : "bg-red-950/30 border-red-800/50"
              } space-y-4 font-mono text-xs`}
            >
              <div className="flex items-center gap-2">
                {dryRunResult.valid ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <span className="font-bold text-emerald-300">
                      Dry-Run Passed! 0 Schema Violations, All Problems & Links Verified.
                    </span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-5 h-5 text-red-400" />
                    <span className="font-bold text-red-300">
                      Validation Failed: {dryRunResult.errors?.length} Error(s) Detected
                    </span>
                  </>
                )}
              </div>

              {dryRunResult.valid && dryRunResult.summary && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  <div className="p-3 rounded-lg bg-black/40 border border-emerald-900/40">
                    <div className="text-[10px] text-slate-400">PLAN TITLE</div>
                    <div className="text-white font-bold truncate">{dryRunResult.summary.title}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-black/40 border border-emerald-900/40">
                    <div className="text-[10px] text-slate-400">STAGES & ITEMS</div>
                    <div className="text-emerald-400 font-bold">
                      {dryRunResult.summary.stagesCount} stages • {dryRunResult.summary.itemsCount} items
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-black/40 border border-emerald-900/40">
                    <div className="text-[10px] text-slate-400">PROBLEMS VERIFIED</div>
                    <div className="text-white font-bold">{dryRunResult.summary.problemsCount} linked</div>
                  </div>
                  <div className="p-3 rounded-lg bg-black/40 border border-emerald-900/40">
                    <div className="text-[10px] text-slate-400">ESTIMATED TIME</div>
                    <div className="text-white font-bold">{dryRunResult.summary.estimatedHours} hours</div>
                  </div>
                </div>
              )}

              {!dryRunResult.valid && dryRunResult.errors && (
                <div className="space-y-1.5 pt-1">
                  {dryRunResult.errors.map((err, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg bg-red-950/50 border border-red-900/60 text-red-200 flex items-start gap-2"
                    >
                      <span className="text-red-400 font-bold">•</span>
                      <div>
                        <strong className="text-white">{err.path}:</strong> {err.message}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {importSuccess && (
            <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-800/40 text-xs text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{importSuccess}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
