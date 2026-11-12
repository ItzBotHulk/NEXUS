"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import {
  Swords,
  Users,
  Clock,
  Flame,
  Shield,
  Code2,
  RefreshCw,
  Copy,
  Check,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Trophy,
  Flag,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { getSocket, disconnectSocket } from "@/lib/socket";
import { MonacoCodeEditor } from "@/components/editor/MonacoEditor";
import { ProblemStatement } from "@/components/editor/ProblemStatement";
import { ConsolePanel } from "@/components/editor/ConsolePanel";

const defaultTemplates: Record<string, string> = {
  javascript: `// Write your competitive solution\nfunction solution() {\n  \n}\n`,
  python: `# Write your competitive solution\ndef solution():\n    pass\n`,
  cpp: `#include <iostream>\nusing namespace std;\n\n// Write your competitive solution\n`,
  java: `public class Solution {\n    // Write your competitive solution\n}\n`,
  go: `package main\n\n// Write your competitive solution\n`,
};

interface OpponentData {
  id: string;
  username: string;
  rating: number;
  passCount: number;
  totalCount: number;
  isTyping: boolean;
  solved: boolean;
}

interface BattleMatchState {
  roomCode: string;
  battleId: string;
  problem: {
    id: string;
    title: string;
    slug: string;
    difficulty: string;
    description: string;
    starterCode?: any;
    testCases: any[];
  };
  durationSeconds: number;
  remainingSeconds: number;
  opponent: OpponentData | null;
}

interface MatchResultData {
  winnerId: string;
  winnerUsername: string;
  eloChange: Record<string, { oldRating: number; newRating: number; delta: number }>;
  message: string;
}

function BattleLobbyContent() {
  const { data: session } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRoom = searchParams.get("room") || "";

  // Guard company users
  useEffect(() => {
    if (session?.user && (session.user as { role?: string }).role === "COMPANY") {
      router.push("/company/dashboard");
    }
  }, [session, router]);

  // Lobby & Queue state
  const [selectedDifficulty, setSelectedDifficulty] = useState("EASY");
  const [isQueueing, setIsQueueing] = useState(false);
  const [queueElapsed, setQueueElapsed] = useState(0);
  const [roomInput, setRoomInput] = useState(initialRoom);
  const [copied, setCopied] = useState(false);

  // Active match state
  const [match, setMatch] = useState<BattleMatchState | null>(null);
  const [matchResult, setMatchResult] = useState<MatchResultData | null>(null);

  // Coding Studio inside battle
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState(defaultTemplates["javascript"]);
  const [executing, setExecuting] = useState(false);
  const [runResult, setRunResult] = useState<any>(null);
  const [submissionResult, setSubmissionResult] = useState<any>(null);
  const typingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Connect Socket.io
  useEffect(() => {
    const socket = getSocket();

    socket.on("battle:queue:waiting", () => {
      setIsQueueing(true);
    });

    socket.on("battle:queue:left", () => {
      setIsQueueing(false);
      setQueueElapsed(0);
    });

    // Match Found handler
    socket.on("battle:match:found", (data: any) => {
      setIsQueueing(false);
      const myId = session?.user?.id;
      const opponentData = data.players.find((p: any) => p.id !== myId) || data.players[0];

      setMatch({
        roomCode: data.roomCode,
        battleId: data.battleId,
        problem: data.problem,
        durationSeconds: data.durationSeconds,
        remainingSeconds: data.durationSeconds,
        opponent: opponentData
          ? {
              id: opponentData.id,
              username: opponentData.username,
              rating: opponentData.rating,
              passCount: 0,
              totalCount: data.problem.testCases?.length || 3,
              isTyping: false,
              solved: false,
            }
          : null,
      });

      // Set initial code
      const templates = data.problem.starterCode || defaultTemplates;
      setCode(templates["javascript"] || defaultTemplates["javascript"]);
      setMatchResult(null);
    });

    // Timer tick handler
    socket.on("battle:timer:tick", (data: { remainingSeconds: number }) => {
      setMatch((prev) => (prev ? { ...prev, remainingSeconds: data.remainingSeconds } : null));
    });

    // Opponent telemetry handler
    socket.on("battle:opponent:progress", (data: any) => {
      setMatch((prev) => {
        if (!prev || !prev.opponent) return prev;
        return {
          ...prev,
          opponent: {
            ...prev.opponent,
            passCount: data.passCount,
            totalCount: data.totalCount,
            isTyping: data.isTyping,
          },
        };
      });
    });

    // Match Ended handler
    socket.on("battle:match:ended", (data: MatchResultData) => {
      setMatchResult(data);
    });

    return () => {
      socket.off("battle:queue:waiting");
      socket.off("battle:queue:left");
      socket.off("battle:match:found");
      socket.off("battle:timer:tick");
      socket.off("battle:opponent:progress");
      socket.off("battle:match:ended");
    };
  }, [session]);

  // Queue elapsed timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isQueueing) {
      timer = setInterval(() => setQueueElapsed((s) => s + 1), 1000);
    }
    return () => clearInterval(timer);
  }, [isQueueing]);

  const handleJoinQueue = () => {
    const socket = getSocket();
    socket.emit("battle:queue:join", { difficulty: selectedDifficulty });
    setIsQueueing(true);
    setQueueElapsed(0);
  };

  const handleLeaveQueue = () => {
    const socket = getSocket();
    socket.emit("battle:queue:leave");
    setIsQueueing(false);
  };

  const handleJoinByCode = () => {
    if (!roomInput.trim()) return;
    const socket = getSocket();
    socket.emit("battle:room:join", { roomCode: roomInput.trim() });
  };

  const handleCodeChange = (newVal: string | undefined) => {
    const val = newVal || "";
    setCode(val);

    if (match) {
      const socket = getSocket();
      socket.emit("battle:progress", {
        roomCode: match.roomCode,
        passCount: runResult?.passCount || 0,
        totalCount: match.problem.testCases?.length || 3,
        isTyping: true,
      });

      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      typingTimerRef.current = setTimeout(() => {
        socket.emit("battle:progress", {
          roomCode: match.roomCode,
          passCount: runResult?.passCount || 0,
          totalCount: match.problem.testCases?.length || 3,
          isTyping: false,
        });
      }, 1500);
    }
  };

  const handleRunCode = async () => {
    if (!match) return;
    setExecuting(true);
    setSubmissionResult(null);

    const sampleTests = (match.problem.testCases || [])
      .filter((tc) => !tc.isHidden)
      .map((tc) => ({
        input: tc.input,
        expectedOutput: tc.expectedOutput,
      }));

    const testsToRun = sampleTests.length > 0 ? sampleTests : [{ input: "0", expectedOutput: "0" }];

    try {
      const res = await fetch("/api/execution/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language, testCases: testsToRun }),
      });
      const data = await res.json();
      setRunResult(data);

      // Broadcast passed test count to opponent
      const socket = getSocket();
      socket.emit("battle:progress", {
        roomCode: match.roomCode,
        passCount: data.passCount,
        totalCount: match.problem.testCases.length,
        isTyping: false,
      });
    } catch (e) {
      console.error(e);
    } finally {
      setExecuting(false);
    }
  };

  const handleSubmitSolution = async () => {
    if (!match) return;
    setExecuting(true);
    setRunResult(null);

    try {
      const res = await fetch("/api/execution/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problemId: match.problem.id,
          slug: match.problem.slug,
          code,
          language,
        }),
      });
      const data = await res.json();
      setSubmissionResult(data);

      if (data.status === "ACCEPTED") {
        const socket = getSocket();
        socket.emit("battle:solution:submit", {
          roomCode: match.roomCode,
          solved: true,
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setExecuting(false);
    }
  };

  const handleForfeit = () => {
    if (!match) return;
    if (confirm("Are you sure you want to forfeit this battle? It will count as a loss.")) {
      const socket = getSocket();
      socket.emit("battle:forfeit", { roomCode: match.roomCode });
    }
  };

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const formatQueueTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  // ---------------------------------------------------------------------------
  // VIEW 1: ACTIVE LIVE 1V1 ARENA
  // ---------------------------------------------------------------------------
  if (match) {
    const opponent = match.opponent;
    const isMeWinner = matchResult?.winnerId === session?.user?.id;
    const myEloChange = session?.user?.id && matchResult?.eloChange?.[session.user.id];

    return (
      <div className="h-[calc(100vh-6rem)] flex flex-col space-y-3">
        {/* Battle Arena Header with Live Opponent Telemetry */}
        <div className="glass-card p-3 rounded-2xl border border-surface-border bg-surface-card flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="w-3 h-3 rounded-full bg-rose-500 animate-ping" />
            <span className="font-mono text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Swords className="w-4 h-4 text-nexus-purpleGlow" /> 1v1 Battle Arena ({match.roomCode})
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-nexus-purple/20 text-nexus-purpleGlow border border-nexus-purple/30">
              {match.problem.difficulty} • {match.problem.title}
            </span>
          </div>

          {/* Center Timer */}
          <div className="flex items-center gap-2 px-4 py-1.5 rounded-xl bg-background border border-surface-border font-mono text-sm font-bold text-amber-400">
            <Clock className="w-4 h-4 animate-pulse" /> {formatTimer(match.remainingSeconds)}
          </div>

          {/* Right Opponent Status */}
          <div className="flex items-center gap-4">
            {opponent && (
              <div className="flex items-center gap-3 p-2 rounded-xl bg-background/80 border border-surface-border">
                <div className="w-7 h-7 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center font-bold text-xs">
                  {opponent.username[0]?.toUpperCase() || "O"}
                </div>
                <div className="text-left text-xs">
                  <div className="font-bold text-white flex items-center gap-1.5">
                    {opponent.username}
                    <span className="text-[10px] text-slate-400 font-mono">({opponent.rating} ELO)</span>
                  </div>
                  <div className="text-[10px] font-mono flex items-center gap-2">
                    <span className="text-emerald-400 font-bold">
                      {opponent.passCount}/{opponent.totalCount} tests passed
                    </span>
                    {opponent.isTyping && (
                      <span className="text-nexus-cyan animate-pulse">Typing...</span>
                    )}
                  </div>
                </div>
              </div>
            )}

            <button
              onClick={handleForfeit}
              className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 text-xs font-bold transition-all flex items-center gap-1"
              title="Forfeit match"
            >
              <Flag className="w-3.5 h-3.5" /> Forfeit
            </button>
          </div>
        </div>

        {/* Studio Workspace */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-3 min-h-0 overflow-hidden">
          {/* Problem Statement Left (5 Cols) */}
          <div className="lg:col-span-5 h-full overflow-hidden">
            <ProblemStatement
              problem={{
                title: match.problem.title,
                difficulty: match.problem.difficulty,
                category: "Competitive Algorithms",
                description: match.problem.description,
              }}
            />
          </div>

          {/* Monaco Studio & Console Right (7 Cols) */}
          <div className="lg:col-span-7 h-full flex flex-col gap-3 min-h-0 overflow-hidden">
            {/* Editor Action Bar */}
            <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-surface-card border border-surface-border text-xs">
              <div className="flex items-center gap-2">
                <select
                  value={language}
                  onChange={(e) => {
                    const l = e.target.value;
                    setLanguage(l);
                    const templates = match.problem.starterCode || defaultTemplates;
                    setCode(templates[l] || defaultTemplates[l]);
                  }}
                  className="px-2 py-1 rounded-lg bg-background border border-surface-border text-white text-xs font-mono font-bold focus:outline-none"
                >
                  <option value="javascript">JavaScript</option>
                  <option value="python">Python 3</option>
                  <option value="cpp">C++</option>
                  <option value="java">Java</option>
                  <option value="go">Go</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleRunCode}
                  disabled={executing}
                  className="px-3 py-1 rounded-lg bg-surface-dark hover:bg-surface-hover border border-surface-border text-xs font-bold text-slate-200 flex items-center gap-1.5 transition-all"
                >
                  <Play className="w-3 h-3 fill-current text-nexus-cyan" /> Run
                </button>
                <button
                  onClick={handleSubmitSolution}
                  disabled={executing}
                  className="px-4 py-1 rounded-lg bg-gradient-to-r from-nexus-purple to-nexus-blue text-white text-xs font-bold flex items-center gap-1.5 shadow-glow-purple transition-all"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" /> Submit Duel
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-0 rounded-xl overflow-hidden border border-surface-border glass-card">
              <MonacoCodeEditor
                value={code}
                language={language}
                onChange={handleCodeChange}
              />
            </div>

            <div className="h-44 shrink-0 rounded-xl overflow-hidden border border-surface-border glass-card">
              <ConsolePanel
                result={runResult}
                loading={executing}
                submissionResult={submissionResult}
              />
            </div>
          </div>
        </div>

        {/* MATCH RESULT SETTLEMENT MODAL */}
        {matchResult && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="glass-card bg-[#0C0F17] border border-surface-border rounded-2xl max-w-md w-full p-6 text-center space-y-5 shadow-2xl relative">
              {isMeWinner ? (
                <>
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 mx-auto flex items-center justify-center text-3xl animate-bounce">
                    🏆
                  </div>
                  <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
                    VICTORY!
                  </h2>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-400 mx-auto flex items-center justify-center text-3xl">
                    ⚔️
                  </div>
                  <h2 className="text-2xl font-black text-rose-400">DEFEAT</h2>
                </>
              )}

              <p className="text-xs text-slate-300 font-medium">{matchResult.message}</p>

              {/* Rating Settlement Details */}
              {myEloChange && (
                <div className="p-4 rounded-xl bg-background border border-surface-border space-y-2">
                  <div className="text-xs text-slate-400 uppercase font-mono">Rating Settlement</div>
                  <div className="flex items-center justify-center gap-3 text-lg font-mono font-black text-white">
                    <span>{myEloChange.oldRating} ELO</span>
                    <ArrowRight className="w-4 h-4 text-slate-500" />
                    <span className={myEloChange.delta >= 0 ? "text-emerald-400" : "text-rose-400"}>
                      {myEloChange.newRating} ELO
                    </span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-surface-card">
                      {myEloChange.delta >= 0 ? `+${myEloChange.delta}` : myEloChange.delta}
                    </span>
                  </div>
                  <div className="text-[11px] text-amber-400 font-mono">
                    {isMeWinner ? "+150 XP Winner Bonus" : "+25 XP Participation"}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => {
                    setMatch(null);
                    setMatchResult(null);
                    handleJoinQueue();
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-nexus-purple to-nexus-blue text-xs font-bold text-white shadow-glow-purple flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" /> Rematch / Queue Again
                </button>
                <button
                  onClick={() => {
                    setMatch(null);
                    setMatchResult(null);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-surface-card hover:bg-surface-hover border border-surface-border text-xs font-bold text-slate-300"
                >
                  Return to Lobby
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // VIEW 2: BATTLE LOBBY & MATCHMAKING QUEUE
  // ---------------------------------------------------------------------------
  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-surface-border">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <Swords className="w-8 h-8 text-nexus-purpleGlow" /> Competitive 1v1 Battle Arena
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time multiplayer coding duels. Match against peers with similar ELO ratings, solve in real-time, and climb divisions.
          </p>
        </div>
      </div>

      {/* Main Grid: Left Matchmaking & Right Private Room */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left 7 Cols: Ranked Matchmaking */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-card p-6 sm:p-8 rounded-2xl border border-surface-border space-y-6 bg-surface-card">
            <h2 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Shield className="w-4 h-4 text-nexus-purpleGlow" /> Ranked Duel Matchmaking
            </h2>

            {/* Difficulty Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2">
                Problem Difficulty Tier
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: "EASY", label: "Easy Duel", desc: "Arrays, Strings, HashMaps" },
                  { id: "MEDIUM", label: "Medium Duel", desc: "Trees, Two Pointers, Sliding Window" },
                  { id: "HARD", label: "Hard Duel", desc: "Dynamic Programming, Graphs" },
                ].map((tier) => (
                  <button
                    key={tier.id}
                    onClick={() => setSelectedDifficulty(tier.id)}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      selectedDifficulty === tier.id
                        ? "bg-nexus-purple/20 border-nexus-purple text-white shadow-glow-purple"
                        : "bg-background/60 border-surface-border text-slate-400 hover:text-white"
                    }`}
                  >
                    <div className="text-xs font-bold text-white">{tier.label}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{tier.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Queue Action Button */}
            <div className="pt-2">
              {isQueueing ? (
                <div className="p-6 rounded-2xl bg-nexus-purple/10 border border-nexus-purple/30 text-center space-y-3">
                  <div className="w-10 h-10 rounded-full border-3 border-nexus-purple border-t-transparent animate-spin mx-auto" />
                  <div className="text-sm font-bold text-white">Searching for an opponent...</div>
                  <div className="text-xs font-mono text-slate-400">
                    Matching by rating proximity • Time in queue: {formatQueueTime(queueElapsed)}
                  </div>
                  <button
                    onClick={handleLeaveQueue}
                    className="px-5 py-2 rounded-xl bg-surface-card hover:bg-surface-hover border border-surface-border text-xs font-bold text-slate-300"
                  >
                    Cancel Matchmaking
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleJoinQueue}
                  className="w-full py-4 rounded-xl text-sm font-extrabold text-white bg-gradient-to-r from-nexus-purple via-indigo-600 to-nexus-blue hover:opacity-95 shadow-glow-purple flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
                >
                  <Swords className="w-5 h-5" /> Find Ranked Match Now
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Private Rooms & Rules */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-card p-6 rounded-2xl border border-surface-border space-y-4 bg-surface-card">
            <h3 className="text-xs font-bold uppercase text-slate-300 flex items-center gap-2">
              <Users className="w-4 h-4 text-nexus-cyan" /> Join Private Room by Code
            </h3>
            <p className="text-xs text-slate-400">
              Battle directly with a friend or colleague using a custom duel room code.
            </p>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={roomInput}
                onChange={(e) => setRoomInput(e.target.value.toUpperCase())}
                placeholder="e.g. BATTLE-8492"
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-background border border-surface-border text-xs text-white font-mono font-bold focus:outline-none focus:border-nexus-purple"
              />
              <button
                onClick={handleJoinByCode}
                className="px-4 py-2.5 rounded-xl bg-nexus-blue text-xs font-bold text-white shadow-glow-blue hover:opacity-90"
              >
                Join
              </button>
            </div>
          </div>

          {/* Duel Rules Briefing */}
          <div className="p-5 rounded-2xl bg-[#0C0F17] border border-surface-border space-y-2 text-xs text-slate-300">
            <div className="font-bold text-white flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400" /> Duel Protocols:
            </div>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-400 text-[11px] leading-relaxed">
              <li>Both developers receive the identical algorithmic challenge simultaneously.</li>
              <li>Opponent progress (test cases passed) updates live, but code is never exposed.</li>
              <li>First player to pass 100% of test cases triggers immediate victory.</li>
              <li>Winner receives +15–32 ELO; forfeits or timeouts result in rating deductions.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BattleLobbyPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 max-w-7xl mx-auto flex items-center justify-center min-h-[60vh]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-nexus-purple border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-slate-400 font-mono">Initializing Duel Subsystems...</p>
          </div>
        </div>
      }
    >
      <BattleLobbyContent />
    </Suspense>
  );
}
