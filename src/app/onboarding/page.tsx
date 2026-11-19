"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  Zap,
  CheckCircle2,
  Swords,
  Code2,
  Volume2,
  ArrowRight,
  Sparkles,
  Trophy,
  Brain,
  Layers,
} from "lucide-react";

interface DiagnosticQuestion {
  id: number;
  category: string;
  question: string;
  options: { label: string; text: string; correct: boolean }[];
  explanation: string;
}

const QUESTIONS: DiagnosticQuestion[] = [
  {
    id: 1,
    category: "Complexity & Data Structures",
    question:
      "What is the worst-case time complexity of searching for a key in a Hash Map with collisions vs. a Balanced Binary Search Tree (AVL)?",
    options: [
      { label: "A", text: "O(1) vs O(1)", correct: false },
      { label: "B", text: "O(N) vs O(log N)", correct: true },
      { label: "C", text: "O(log N) vs O(N)", correct: false },
      { label: "D", text: "O(N²) vs O(log N)", correct: false },
    ],
    explanation:
      "In worst-case degenerate hash collisions, lookup is O(N) along the collision bucket, whereas an AVL tree guarantees O(log N) height balance.",
  },
  {
    id: 2,
    category: "Graph & Grid Algorithms",
    question:
      "You are searching for the shortest path from start to target in an unweighted 2D grid with obstacles. Which algorithm guarantees minimal distance first?",
    options: [
      { label: "A", text: "Depth-First Search (DFS) with backtracking", correct: false },
      { label: "B", text: "Breadth-First Search (BFS) with a FIFO queue", correct: true },
      { label: "C", text: "Bellman-Ford relaxation", correct: false },
      { label: "D", text: "Prim's Minimum Spanning Tree", correct: false },
    ],
    explanation:
      "BFS visits vertices in order of their distance from the source, guaranteeing that the first time the destination is dequeued, it is along the shortest path.",
  },
  {
    id: 3,
    category: "Algorithmic Trade-offs",
    question:
      "When solving Two-Sum on an unsorted array of N elements, what is the trade-off of a One-Pass Hash Map vs. Sorting + Two Pointers?",
    options: [
      {
        label: "A",
        text: "Hash Map: O(N) time & O(N) space; Two Pointers: O(N log N) time & O(1) aux space",
        correct: true,
      },
      {
        label: "B",
        text: "Hash Map: O(N²) time & O(1) space; Two Pointers: O(N) time & O(N) space",
        correct: false,
      },
      {
        label: "C",
        text: "Both approaches require strictly O(N log N) time and O(N) space",
        correct: false,
      },
      {
        label: "D",
        text: "Two Pointers is always O(1) time complexity",
        correct: false,
      },
    ],
    explanation:
      "A hash map trades O(N) memory for O(N) linear time, while sorting takes O(N log N) but avoids auxiliary hash table allocations.",
  },
];

export default function OnboardingPage() {
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState<"diagnostic" | "result">("diagnostic");
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [qId: number]: number }>({});
  const [submitting, setSubmitting] = useState(false);
  const [resultData, setResultData] = useState<{
    rating: number;
    tier: { name: string; color: string };
    xpEarned: number;
    score: number;
  } | null>(null);

  const q = QUESTIONS[currentQIndex];
  const isSelected = selectedAnswers[q.id] !== undefined;

  const handleSelectOption = (optionIndex: number) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [q.id]: optionIndex,
    }));
  };

  const handleNextOrSubmit = async () => {
    if (currentQIndex < QUESTIONS.length - 1) {
      setCurrentQIndex((prev) => prev + 1);
    } else {
      // Calculate score and submit calibration to server
      let score = 0;
      QUESTIONS.forEach((quest) => {
        const pickedIdx = selectedAnswers[quest.id];
        if (pickedIdx !== undefined && quest.options[pickedIdx].correct) {
          score += 1;
        }
      });

      setSubmitting(true);
      try {
        const res = await fetch("/api/user/onboarding", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ score, answers: selectedAnswers }),
        });
        const data = await res.json();
        setResultData({
          rating: data.rating || (score >= 3 ? 1100 : score === 2 ? 1050 : 1000),
          tier: data.tier || { name: "Bronze I", color: "#CD7F32" },
          xpEarned: data.xpEarned || 50,
          score,
        });
        setCurrentStep("result");
      } catch (err) {
        console.error("Onboarding submission failed:", err);
        setResultData({
          rating: score >= 3 ? 1100 : score === 2 ? 1050 : 1000,
          tier: { name: "Bronze I", color: "#CD7F32" },
          xpEarned: 50,
          score,
        });
        setCurrentStep("result");
      } finally {
        setSubmitting(false);
      }
    }
  };

  const handleSkip = () => {
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-[#0A0D12] text-[#EEF1F5] flex flex-col font-sans selection:bg-cyan-400 selection:text-[#0A0D12]">
      {/* Top Banner */}
      <header className="h-16 border-b border-[#242C3D] px-6 flex items-center justify-between bg-[#0A0D12]/90 backdrop-blur sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-cyan-400/10 border border-cyan-400/30 flex items-center justify-center text-cyan-400 font-mono font-bold text-sm">
            N
          </div>
          <span className="font-bold tracking-tight text-white">CodeQuest Onboarding</span>
        </div>
        <button
          onClick={handleSkip}
          className="text-xs font-mono text-slate-400 hover:text-white transition-colors"
        >
          Skip to Arena &rarr;
        </button>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-3xl w-full mx-auto p-6 md:p-10 flex flex-col justify-center">
        {currentStep === "diagnostic" ? (
          <div className="space-y-6">
            {/* Progress Bar & Header */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span className="flex items-center gap-1.5 text-cyan-400 font-medium">
                  <Brain className="w-4 h-4" /> Algorithmic Diagnostic
                </span>
                <span>
                  Question {currentQIndex + 1} of {QUESTIONS.length}
                </span>
              </div>
              <div className="h-1.5 w-full bg-[#1A202C] rounded-full overflow-hidden">
                <div
                  className="h-full bg-cyan-400 rounded-full transition-all duration-300"
                  style={{ width: `${((currentQIndex + 1) / QUESTIONS.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Question Card */}
            <div className="p-8 rounded-2xl bg-[#12161F] border border-[#242C3D] space-y-6 shadow-xl">
              <div>
                <span className="inline-block px-2.5 py-1 rounded text-[11px] font-mono font-semibold bg-cyan-400/10 text-cyan-400 border border-cyan-400/20 mb-3">
                  {q.category}
                </span>
                <h2 className="text-lg md:text-xl font-bold text-white leading-relaxed">
                  {q.question}
                </h2>
              </div>

              {/* Options */}
              <div className="space-y-3">
                {q.options.map((opt, idx) => {
                  const isChoiceSelected = selectedAnswers[q.id] === idx;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3.5 ${
                        isChoiceSelected
                          ? "bg-cyan-400/10 border-cyan-400 text-white shadow-sm"
                          : "bg-[#0A0D12] border-[#242C3D] text-slate-300 hover:border-slate-500 hover:text-white"
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5 ${
                          isChoiceSelected
                            ? "bg-cyan-400 text-[#0A0D12]"
                            : "bg-[#1A202C] text-slate-400"
                        }`}
                      >
                        {opt.label}
                      </span>
                      <span className="text-sm font-medium leading-normal">{opt.text}</span>
                    </button>
                  );
                })}
              </div>

              {/* Actions */}
              <div className="pt-4 flex items-center justify-between border-t border-[#242C3D]">
                <button
                  onClick={() => setCurrentQIndex((prev) => Math.max(0, prev - 1))}
                  disabled={currentQIndex === 0}
                  className="px-4 py-2 text-xs font-semibold rounded-lg text-slate-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-colors"
                >
                  Previous
                </button>

                <button
                  onClick={handleNextOrSubmit}
                  disabled={!isSelected || submitting}
                  className="flex items-center gap-2 px-5 py-2.5 text-xs font-bold rounded-lg bg-cyan-400 text-[#0A0D12] hover:bg-cyan-300 disabled:opacity-40 disabled:pointer-events-none transition-colors shadow-md"
                >
                  <span>
                    {submitting
                      ? "Calibrating..."
                      : currentQIndex === QUESTIONS.length - 1
                      ? "Complete Diagnostic"
                      : "Next Question"}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Step 2 & 3: Results & Checklist */
          <div className="space-y-6">
            <div className="p-8 rounded-2xl bg-[#12161F] border border-[#242C3D] relative overflow-hidden shadow-2xl text-center space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-cyan-400/10 border border-cyan-400/30 flex items-center justify-center text-cyan-400 mx-auto shadow-md">
                <Trophy className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <span className="text-xs font-mono text-cyan-400 font-semibold tracking-wider uppercase">
                  Rating Calibrated
                </span>
                <h1 className="text-2xl md:text-3xl font-extrabold text-white">
                  Welcome to CodeQuest, Developer.
                </h1>
                <p className="text-xs md:text-sm text-slate-400 max-w-md mx-auto">
                  You scored {resultData?.score} of {QUESTIONS.length} on the diagnostic. Your competitive profile and starting tier have been established.
                </p>
              </div>

              {/* Rating Card */}
              <div className="grid grid-cols-3 gap-3 max-w-md mx-auto p-4 rounded-xl bg-[#0A0D12] border border-[#242C3D]">
                <div>
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Starting Elo</div>
                  <div className="text-xl font-bold font-mono text-cyan-400 mt-0.5">
                    {resultData?.rating}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Tier</div>
                  <div className="text-sm font-bold font-mono text-white mt-1">
                    {resultData?.tier.name}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-mono text-slate-400 uppercase">Bonus XP</div>
                  <div className="text-xl font-bold font-mono text-emerald-400 mt-0.5">
                    +{resultData?.xpEarned}
                  </div>
                </div>
              </div>

              {/* Getting Started Checklist */}
              <div className="text-left space-y-3 pt-2">
                <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-400">
                  Getting Started Checklist
                </h3>
                <div className="space-y-2.5">
                  <div className="p-3 rounded-xl bg-[#0A0D12] border border-emerald-500/20 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs font-medium text-white">
                        Complete Initial Algorithmic Calibration
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400 font-bold">COMPLETED</span>
                  </div>

                  <div className="p-3 rounded-xl bg-[#0A0D12] border border-[#242C3D] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Code2 className="w-4 h-4 text-cyan-400" />
                      <span className="text-xs font-medium text-slate-200">
                        Solve Your First Practice Problem (Two Sum)
                      </span>
                    </div>
                    <Link
                      href="/problems/two-sum"
                      className="px-2.5 py-1 text-[11px] font-semibold rounded bg-cyan-400/10 text-cyan-400 border border-cyan-400/20 hover:bg-cyan-400/20 transition-colors"
                    >
                      Solve &rarr;
                    </Link>
                  </div>

                  <div className="p-3 rounded-xl bg-[#0A0D12] border border-[#242C3D] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Swords className="w-4 h-4 text-cyan-400" />
                      <span className="text-xs font-medium text-slate-200">
                        Compete in a 1v1 Battle Arena Duel
                      </span>
                    </div>
                    <Link
                      href="/battle"
                      className="px-2.5 py-1 text-[11px] font-semibold rounded bg-cyan-400/10 text-cyan-400 border border-cyan-400/20 hover:bg-cyan-400/20 transition-colors"
                    >
                      Queue &rarr;
                    </Link>
                  </div>

                  <div className="p-3 rounded-xl bg-[#0A0D12] border border-[#242C3D] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Volume2 className="w-4 h-4 text-cyan-400" />
                      <span className="text-xs font-medium text-slate-200">
                        Connect to Official Developer Voice Lounge
                      </span>
                    </div>
                    <Link
                      href="/communities"
                      className="px-2.5 py-1 text-[11px] font-semibold rounded bg-cyan-400/10 text-cyan-400 border border-cyan-400/20 hover:bg-cyan-400/20 transition-colors"
                    >
                      Join &rarr;
                    </Link>
                  </div>
                </div>
              </div>

              {/* Enter Button */}
              <div className="pt-2">
                <button
                  onClick={() => router.push("/dashboard")}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold rounded-xl bg-cyan-400 text-[#0A0D12] hover:bg-cyan-300 transition-colors shadow-lg"
                >
                  <span>Enter CodeQuest Arena</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
