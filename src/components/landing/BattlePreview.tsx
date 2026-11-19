"use client";

import { useState, useEffect } from "react";
import {
  Swords,
  Mic,
  Volume2,
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
  Zap,
  Terminal,
  Cpu,
  Radio,
  Trophy,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function BattlePreview() {
  const [activePlayer, setActivePlayer] = useState<"p1" | "p2">("p1");
  const [isRunning, setIsRunning] = useState(false);
  const [testCasesPassed, setTestCasesPassed] = useState(2);
  const [timerSeconds, setTimerSeconds] = useState(524); // 08:44
  const [showVictory, setShowVictory] = useState(false);

  // Simulated live battle timer countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setTimerSeconds((prev) => (prev > 0 ? prev - 1 : 600));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const handleSimulateRun = () => {
    if (isRunning) return;
    setIsRunning(true);
    setTestCasesPassed(1);
    setShowVictory(false);

    setTimeout(() => setTestCasesPassed(2), 600);
    setTimeout(() => {
      setTestCasesPassed(3);
      setIsRunning(false);
      setShowVictory(true);
    }, 1200);
  };

  const p1Code = `// P1: Alex_K (Rating: 1850)
function twoSum(nums: number[], target: number): number[] {
  const map = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (map.has(complement)) {
      return [map.get(complement)!, i];
    }
    map.set(nums[i], i);
  }
  return [];
}`;

  const p2Code = `// P2: Shadow_Dev (Rating: 1820)
function twoSum(nums: number[], target: number): number[] {
  // Two-pointer sorting approach
  const indexed = nums.map((val, idx) => ({ val, idx }))
                      .sort((a, b) => a.val - b.val);
  let left = 0, right = nums.length - 1;
  while (left < right) {
    const sum = indexed[left].val + indexed[right].val;
    if (sum === target) return [indexed[left].idx, indexed[right].idx];
    sum < target ? left++ : right--;
  }
  return [];
}`;

  return (
    <section id="arena-preview" className="py-20 bg-canvas relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-canvas-card border border-canvas-hairline text-volt text-xs font-mono uppercase tracking-widest mb-4">
            <Radio className="w-3.5 h-3.5 animate-pulse text-volt" />
            LIVE COMBAT HOLODECK
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold text-editorial-white tracking-tight">
            INTERACTIVE <span className="text-volt">BATTLE SIMULATOR</span>
          </h2>
          <p className="mt-4 text-editorial-muted max-w-2xl mx-auto text-sm sm:text-base font-sans">
            Don&apos;t just read about it. Experience a live duel preview below. Switch viewpoints, execute test suites, and observe sub-millisecond CRDT sync.
          </p>
        </div>

        {/* The Holodeck Frame */}
        <div className="rounded-2xl bg-canvas-subtle border border-canvas-hairline overflow-hidden shadow-2xl">
          
          {/* Top Control Header */}
          <div className="bg-canvas-card px-4 sm:px-6 py-3.5 border-b border-canvas-hairline flex flex-wrap items-center justify-between gap-4">
            
            {/* Arena Info & Badge */}
            <div className="flex items-center gap-3">
              <span className="w-2.5 h-2.5 rounded-full bg-combat-hard animate-ping" />
              <div className="font-mono text-xs font-bold text-editorial-white uppercase tracking-wider flex items-center gap-2">
                <Swords className="w-4 h-4 text-volt" />
                <span>ARENA_#8492</span>
              </div>
              <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-combat-easy/10 text-combat-easy border border-combat-easy/20">
                EASY • TWO SUM
              </span>
            </div>

            {/* Middle Voice Waveform Simulation */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-lg bg-canvas-float border border-canvas-hairline text-xs font-mono">
              <Mic className="w-3.5 h-3.5 text-volt animate-pulse" />
              <span className="text-editorial-muted text-[11px]">VOICE CONNECTED</span>
              {/* Equalizer Waveform Bars */}
              <div className="flex items-end gap-0.5 h-3 ml-2">
                {[4, 10, 7, 12, 6, 9, 3].map((h, i) => (
                  <span
                    key={i}
                    className="w-1 bg-volt rounded-full animate-pulse"
                    style={{
                      height: `${h}px`,
                      animationDelay: `${i * 120}ms`,
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Timer & Latency Widget */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-canvas-float border border-canvas-hairline font-mono text-combat-medium text-xs font-bold">
                <Clock className="w-3.5 h-3.5" />
                <span>{formatTimer(timerSeconds)}</span>
              </div>

              <div className="font-mono text-[11px] text-editorial-muted bg-canvas-float px-2.5 py-1 rounded-lg border border-canvas-hairline">
                <span className="text-volt font-bold">14ms</span> SYNC
              </div>
            </div>
          </div>

          {/* Perspective Switcher Tabs */}
          <div className="bg-canvas-card/60 px-4 sm:px-6 py-2 border-b border-canvas-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActivePlayer("p1")}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-2 ${
                  activePlayer === "p1"
                    ? "bg-volt text-canvas shadow-volt-sm"
                    : "text-editorial-muted hover:text-editorial-white bg-canvas-float"
                }`}
              >
                <span>P1: Alex_K (You)</span>
                <span className="text-[10px] opacity-75">1850 ELO</span>
              </button>

              <button
                onClick={() => setActivePlayer("p2")}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-2 ${
                  activePlayer === "p2"
                    ? "bg-volt text-canvas shadow-volt-sm"
                    : "text-editorial-muted hover:text-editorial-white bg-canvas-float"
                }`}
              >
                <span>P2: Shadow_Dev (Opponent)</span>
                <span className="text-[10px] opacity-75">1820 ELO</span>
              </button>
            </div>

            <div className="text-xs font-mono text-editorial-dim hidden sm:block">
              CLICK PLAYERS TO TOGGLE LIVE CODE DIFF
            </div>
          </div>

          {/* Main 3-Column Arena Simulation Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-canvas-border">
            
            {/* Column 1: Problem Spec & Test Suite (4 Cols) */}
            <div className="lg:col-span-4 p-5 sm:p-6 bg-canvas-subtle space-y-4">
              <div className="flex items-center justify-between border-b border-canvas-border pb-3">
                <h3 className="font-display font-bold text-editorial-white text-base">
                  Problem: Two Sum
                </h3>
                <span className="font-mono text-[11px] text-combat-easy bg-combat-easy/10 px-2 py-0.5 rounded border border-combat-easy/20">
                  Easy
                </span>
              </div>

              <p className="text-xs text-editorial-muted leading-relaxed font-sans">
                Given an array of integers <code className="font-mono text-volt">nums</code> and an integer <code className="font-mono text-volt">target</code>, return indices of the two numbers such that they add up to target.
              </p>

              {/* Sample Case */}
              <div className="space-y-2 pt-2">
                <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-editorial-dim">
                  Target Evaluation
                </div>
                <div className="p-3 rounded-xl bg-canvas-card border border-canvas-hairline font-mono text-xs text-editorial-muted space-y-1">
                  <div>nums = [2, 7, 11, 15]</div>
                  <div>target = 9</div>
                  <div className="text-combat-easy font-bold pt-1">
                    Output: [0, 1]
                  </div>
                </div>
              </div>

              {/* Live Test Suite Stepper */}
              <div className="space-y-2 pt-2">
                <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-editorial-dim">
                  Test Execution Engine
                </div>
                <div className="space-y-1.5 font-mono text-xs">
                  <div className={`p-2 rounded-lg border flex items-center justify-between ${
                    testCasesPassed >= 1
                      ? "bg-combat-easy/10 border-combat-easy/30 text-combat-easy"
                      : "bg-canvas-card border-canvas-border text-editorial-dim"
                  }`}>
                    <span>Test Case 1: [2,7,11,15]</span>
                    <span className="font-bold">{testCasesPassed >= 1 ? "PASSED (8ms)" : "PENDING"}</span>
                  </div>

                  <div className={`p-2 rounded-lg border flex items-center justify-between ${
                    testCasesPassed >= 2
                      ? "bg-combat-easy/10 border-combat-easy/30 text-combat-easy"
                      : "bg-canvas-card border-canvas-border text-editorial-dim"
                  }`}>
                    <span>Test Case 2: [3,2,4]</span>
                    <span className="font-bold">{testCasesPassed >= 2 ? "PASSED (11ms)" : "PENDING"}</span>
                  </div>

                  <div className={`p-2 rounded-lg border flex items-center justify-between ${
                    testCasesPassed >= 3
                      ? "bg-combat-easy/10 border-combat-easy/30 text-combat-easy"
                      : "bg-canvas-card border-canvas-border text-editorial-dim"
                  }`}>
                    <span>Test Case 3: [3,3]</span>
                    <span className="font-bold">{testCasesPassed >= 3 ? "PASSED (14ms)" : "PENDING"}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Column 2: Code Editor & Execution Button (8 Cols) */}
            <div className="lg:col-span-8 p-5 sm:p-6 bg-canvas flex flex-col justify-between font-mono text-xs">
              <div>
                {/* Editor Top Bar */}
                <div className="flex items-center justify-between pb-3 border-b border-canvas-border text-editorial-muted">
                  <span className="flex items-center gap-2 text-editorial-white font-bold">
                    <Terminal className="w-4 h-4 text-volt" />
                    <span>solution.ts</span>
                  </span>
                  <span className="text-[11px] text-editorial-dim">TypeScript 5.7 • Isolated Sandbox</span>
                </div>

                {/* Code Window with Code Syntax */}
                <div className="py-4 overflow-x-auto">
                  <pre className="text-editorial-white leading-relaxed font-mono">
                    <code>{activePlayer === "p1" ? p1Code : p2Code}</code>
                  </pre>
                </div>
              </div>

              {/* Execution Actions & Victory Trigger */}
              <div className="pt-4 border-t border-canvas-border flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-editorial-muted">
                    Tests Passed: <strong className="text-volt">{testCasesPassed}/3</strong>
                  </span>
                  {showVictory && (
                    <motion.span
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="px-2.5 py-0.5 rounded-full bg-combat-easy/10 text-combat-easy border border-combat-easy/30 font-mono text-[11px] font-bold flex items-center gap-1"
                    >
                      <Trophy className="w-3.5 h-3.5 text-combat-easy" />
                      VICTORY (+32 ELO)
                    </motion.span>
                  )}
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => {
                      setTestCasesPassed(0);
                      setShowVictory(false);
                    }}
                    className="p-2 rounded-xl bg-canvas-card hover:bg-canvas-float border border-canvas-hairline text-editorial-muted hover:text-editorial-white transition-colors"
                    title="Reset Simulator"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleSimulateRun}
                    disabled={isRunning}
                    className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-volt hover:bg-volt-hover text-canvas font-mono font-bold text-xs uppercase tracking-wider shadow-volt transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {isRunning ? (
                      <>
                        <Cpu className="w-4 h-4 animate-spin" />
                        Executing Sandbox...
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-current" />
                        Run Duel Simulation
                      </>
                    )}
                  </button>
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
