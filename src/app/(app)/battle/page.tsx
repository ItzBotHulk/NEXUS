"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import {
  Swords,
  Users,
  Clock,
  Shield,
  Copy,
  Check,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Trophy,
  Flag,
  Sparkles,
  Zap,
  Radio,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { getSocket, disconnectSocket } from "@/lib/socket";
import { MonacoCodeEditor } from "@/components/editor/MonacoEditor";
import { ProblemStatement } from "@/components/editor/ProblemStatement";
import { ConsolePanel } from "@/components/editor/ConsolePanel";
import {
  playMatchFoundSound,
  playBattleWinSound,
  playBattleLossSound,
  playTestPassSound,
  playTestFailSound,
} from "@/lib/sound";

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

  useEffect(() => {
    if (session?.user && (session.user as { role?: string }).role === "COMPANY") {
      router.push("/company/dashboard");
    }
  }, [session, router]);

  const [selectedDifficulty, setSelectedDifficulty] = useState("EASY");
  const [isQueueing, setIsQueueing] = useState(false);
  const [queueElapsed, setQueueElapsed] = useState(0);
  const [roomInput, setRoomInput] = useState(initialRoom);
  const [copied, setCopied] = useState(false);
  const [waitingDuel, setWaitingDuel] = useState<{
    roomCode: string;
    message: string;
    problemTitle?: string;
  } | null>(null);
  const [inviteCopied, setInviteCopied] = useState(false);

  const [match, setMatch] = useState<BattleMatchState | null>(null);
  const [matchResult, setMatchResult] = useState<MatchResultData | null>(null);

  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState(defaultTemplates["javascript"]);
  const [executing, setExecuting] = useState(false);
  const [runResult, setRunResult] = useState<any>(null);
  const [submissionResult, setSubmissionResult] = useState<any>(null);

  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const queueIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const typingTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const socket = getSocket();

    socket.on("battle:room:waiting", (data: { roomCode: string; message: string; problemTitle?: string }) => {
      setWaitingDuel({
        roomCode: data.roomCode,
        message: data.message,
        problemTitle: data.problemTitle,
      });
      setIsQueueing(false);
    });

    socket.on("battle:matched", (data: any) => {
      setIsQueueing(false);
      setWaitingDuel(null);
      setMatchResult(null);
      playMatchFoundSound();

      const isUser1 = data.player1.id === session?.user?.id;
      const oppData = isUser1 ? data.player2 : data.player1;

      setMatch({
        roomCode: data.roomCode,
        battleId: data.battleId,
        problem: data.problem,
        durationSeconds: data.durationSeconds || 900,
        remainingSeconds: data.durationSeconds || 900,
        opponent: {
          id: oppData.id,
          username: oppData.username,
          rating: oppData.rating,
          passCount: 0,
          totalCount: data.problem.testCases?.length || 3,
          isTyping: false,
          solved: false,
        },
      });

      const starter = data.problem.starterCode?.[language] || defaultTemplates[language];
      setCode(starter);
      setRunResult(null);
      setSubmissionResult(null);
    });

    socket.on("battle:timer:tick", (data: { remainingSeconds: number }) => {
      setMatch((prev) => (prev ? { ...prev, remainingSeconds: data.remainingSeconds } : null));
    });

    socket.on("battle:opponent:progress", (data: { passCount: number; isTyping: boolean }) => {
      setMatch((prev) => {
        if (!prev || !prev.opponent) return prev;
        return {
          ...prev,
          opponent: {
            ...prev.opponent,
            passCount: data.passCount,
            isTyping: data.isTyping,
          },
        };
      });
    });

    socket.on("battle:ended", (data: MatchResultData) => {
      setMatchResult(data);
      if (data.winnerId === session?.user?.id) {
        playBattleWinSound();
      } else if (data.winnerId) {
        playBattleLossSound();
      }
    });

    socket.on("battle:match:ended", (data: MatchResultData) => {
      setMatchResult(data);
      if (data.winnerId === session?.user?.id) {
        playBattleWinSound();
      } else if (data.winnerId) {
        playBattleLossSound();
      }
    });

    socket.on("battle:player:disconnected", (data: { username: string; gracePeriodSeconds: number }) => {
      // Disconnect grace period notification
      console.warn(`Opponent ${data.username} disconnected. ${data.gracePeriodSeconds}s forfeit timer active.`);
    });

    socket.on("battle:player:reconnected", (data: { username: string }) => {
      console.log(`Opponent ${data.username} reconnected to battle!`);
    });

    socket.on("battle:error", (data: { message: string }) => {
      alert(data.message);
      setIsQueueing(false);
    });

    return () => {
      socket.off("battle:room:waiting");
      socket.off("battle:matched");
      socket.off("battle:timer:tick");
      socket.off("battle:opponent:progress");
      socket.off("battle:ended");
      socket.off("battle:match:ended");
      socket.off("battle:player:disconnected");
      socket.off("battle:player:reconnected");
      socket.off("battle:error");
    };
  }, [session, language]);

  useEffect(() => {
    if (isQueueing) {
      setQueueElapsed(0);
      queueIntervalRef.current = setInterval(() => {
        setQueueElapsed((q) => q + 1);
      }, 1000);
    } else {
      if (queueIntervalRef.current) clearInterval(queueIntervalRef.current);
    }
    return () => {
      if (queueIntervalRef.current) clearInterval(queueIntervalRef.current);
    };
  }, [isQueueing]);

  const handleJoinQueue = () => {
    const socket = getSocket();
    socket.emit("battle:queue:join", {
      difficulty: selectedDifficulty,
      rating: 1850,
    });
    setIsQueueing(true);
  };

  const handleLeaveQueue = () => {
    const socket = getSocket();
    socket.emit("battle:queue:leave");
    setIsQueueing(false);
  };

  const handleJoinByCode = () => {
    if (!roomInput.trim()) return;
    const socket = getSocket();
    socket.emit("battle:room:join", { roomCode: roomInput.trim(), difficulty: selectedDifficulty });
  };

  const handleCreateRoom = () => {
    const generatedCode = `DUEL-${Math.floor(1000 + Math.random() * 9000)}`;
    setRoomInput(generatedCode);
    const socket = getSocket();
    socket.emit("battle:room:join", {
      roomCode: generatedCode,
      difficulty: selectedDifficulty,
    });
  };

  const handleCopyInviteLink = (codeToCopy: string) => {
    if (typeof window !== "undefined") {
      const url = `${window.location.origin}/battle?room=${codeToCopy}`;
      navigator.clipboard.writeText(url);
      setInviteCopied(true);
      setTimeout(() => setInviteCopied(false), 2000);
    }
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
          code,
          language,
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
    if (confirm("Are you sure you want to forfeit this duel? It will count as a loss.")) {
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
      <div className="h-[calc(100vh-6.5rem)] flex flex-col space-y-2.5">
        {/* Esports Cockpit Telemetry HUD */}
        <div className="p-3 bg-[#12161F] border border-[#1E2430] rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs shadow-lg">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F43F5E] animate-pulse" />
            <span className="font-extrabold text-white flex items-center gap-1.5 tracking-tight">
              <Swords className="w-4 h-4 text-[#C084FC]" /> 1v1 DUEL #{match.roomCode}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#181C26] border border-[#2B3547] text-[11px] font-mono text-[#00C8E5]">
              {match.problem.difficulty} • {match.problem.title}
            </span>
          </div>

          {/* Center Authoritative Countdown Timer */}
          <div className="flex items-center gap-2 font-mono">
            <Clock className="w-4 h-4 text-[#9EABC0]" />
            <span
              className={`text-base font-extrabold tabular-nums ${
                match.remainingSeconds < 120
                  ? "text-[#F43F5E] animate-pulse"
                  : match.remainingSeconds < 300
                  ? "text-[#F59E0B]"
                  : "text-[#00C8E5]"
              }`}
            >
              {formatTimer(match.remainingSeconds)}
            </span>
          </div>

          {/* Opponent Progress Telemetry & Forfeit */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5 bg-[#181C26] px-3 py-1 rounded-lg border border-[#2B3547]">
              <span className="text-[#9EABC0] text-[11px]">Opponent:</span>
              <span className="font-bold text-white">{opponent?.username || "Opponent"}</span>
              <span className="px-1.5 py-0.2 rounded bg-[#C084FC]/20 text-[#C084FC] font-mono text-[10px] font-bold">
                {opponent?.rating || 1850} Elo
              </span>
              <span className="px-1.5 py-0.2 rounded bg-[#00C8E5]/20 text-[#00C8E5] font-mono text-[10px] font-bold">
                {opponent?.passCount || 0}/{opponent?.totalCount || 3} tests
              </span>
              {opponent?.isTyping && (
                <span className="text-[10px] text-[#22C55E] flex items-center gap-1 animate-pulse">
                  <Zap className="w-3 h-3 fill-current" /> Coding...
                </span>
              )}
            </div>

            <button
              onClick={handleForfeit}
              title="Surrender duel"
              className="p-1.5 px-3 rounded-lg bg-[#181C26] hover:bg-[#F43F5E]/20 text-[#9EABC0] hover:text-[#F43F5E] border border-[#2B3547] flex items-center gap-1.5 text-xs transition-colors"
            >
              <Flag className="w-3.5 h-3.5" /> Forfeit
            </button>
          </div>
        </div>

        {/* Live Dual Race Bar (Telemetry comparison) */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-2.5 rounded-lg bg-[#12161F] border border-[#1E2430]">
            <div className="flex items-center justify-between text-xs font-mono mb-1.5">
              <span className="text-[#00C8E5] font-bold">YOU</span>
              <span className="text-white">
                {runResult?.passCount || 0}/{match.problem.testCases?.length || 3} tests passed
              </span>
            </div>
            <div className="h-1.5 bg-[#0A0D12] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#00C8E5] transition-all duration-300"
                style={{
                  width: `${
                    ((runResult?.passCount || 0) / (match.problem.testCases?.length || 3)) * 100
                  }%`,
                }}
              />
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-[#12161F] border border-[#1E2430]">
            <div className="flex items-center justify-between text-xs font-mono mb-1.5">
              <span className="text-[#C084FC] font-bold">OPPONENT ({opponent?.username})</span>
              <span className="text-white">
                {opponent?.passCount || 0}/{opponent?.totalCount || 3} tests passed
              </span>
            </div>
            <div className="h-1.5 bg-[#0A0D12] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#C084FC] transition-all duration-300"
                style={{
                  width: `${
                    ((opponent?.passCount || 0) / (opponent?.totalCount || 3)) * 100
                  }%`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Studio Controls Header */}
        <div className="flex items-center justify-between gap-3 pb-2 border-b border-[#1E2430]">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#9EABC0]">Language:</span>
            <select
              value={language}
              onChange={(e) => {
                setLanguage(e.target.value);
                const starter =
                  match.problem.starterCode?.[e.target.value] || defaultTemplates[e.target.value];
                setCode(starter);
              }}
              className="px-2.5 py-1 rounded-lg bg-[#181C26] border border-[#2B3547] text-xs text-white font-mono"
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
              className="px-3.5 py-1.5 rounded-lg bg-[#181C26] hover:bg-[#202636] border border-[#2B3547] text-xs font-semibold text-white flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5 fill-current text-[#00C8E5]" />
              <span>{executing && !submissionResult ? "Running Tests..." : "Run Tests"}</span>
            </button>
            <button
              onClick={handleSubmitSolution}
              disabled={executing}
              className="btn-brand text-xs h-9 px-4 font-bold flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{executing && !runResult ? "Evaluating..." : "Submit Solution"}</span>
            </button>
          </div>
        </div>

        {/* Dual Split IDE Pane */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-3 min-h-0 overflow-hidden">
          <div className="lg:col-span-5 h-full overflow-hidden">
            <ProblemStatement
              problem={{
                title: match.problem.title,
                difficulty: match.problem.difficulty,
                category: "1v1 Duel",
                description: match.problem.description,
              }}
            />
          </div>

          <div className="lg:col-span-7 h-full flex flex-col gap-2 min-h-0 overflow-hidden">
            <div className="flex-1 min-h-0 rounded-xl overflow-hidden border border-[#1E2430] bg-[#0A0D12]">
              <MonacoCodeEditor
                value={code}
                language={language}
                onChange={handleCodeChange}
              />
            </div>

            <div className="h-48 shrink-0 rounded-xl overflow-hidden border border-[#1E2430]">
              <ConsolePanel
                result={runResult}
                loading={executing}
                submissionResult={submissionResult}
              />
            </div>
          </div>
        </div>

        {/* Match Settlement Verdict Modal */}
        {matchResult && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="p-8 rounded-2xl bg-[#12161F] border-2 border-[#2B3547] max-w-md w-full text-center space-y-4 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-center">
                {isMeWinner ? (
                  <div className="w-16 h-16 rounded-xl bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/40 flex items-center justify-center">
                    <Trophy className="w-8 h-8" />
                  </div>
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-[#F43F5E]/15 text-[#F43F5E] border border-[#F43F5E]/40 flex items-center justify-center">
                    <Swords className="w-8 h-8" />
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-xl font-extrabold text-white">
                  {isMeWinner ? "VICTORY!" : "DEFEAT"}
                </h3>
                <p className="text-xs text-[#9EABC0] mt-1">{matchResult.message}</p>
              </div>

              {myEloChange && (
                <div className="p-4 rounded-xl bg-[#0A0D12] border border-[#1E2430] space-y-1.5 font-mono">
                  <div className="text-xs text-[#9EABC0]">Rating Adjustment</div>
                  <div className="flex items-center justify-center gap-2 text-lg font-bold text-white tabular-nums">
                    <span>{myEloChange.oldRating}</span>
                    <span className="text-[#9EABC0]">→</span>
                    <span>{myEloChange.newRating}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-bold ${
                        myEloChange.delta >= 0
                          ? "bg-[#22C55E]/20 text-[#22C55E]"
                          : "bg-[#F43F5E]/20 text-[#F43F5E]"
                      }`}
                    >
                      {myEloChange.delta >= 0 ? `+${myEloChange.delta}` : myEloChange.delta}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#00C8E5]">
                    {isMeWinner ? "+150 XP bonus earned" : "+25 XP participation"}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => {
                    setMatch(null);
                    setMatchResult(null);
                    handleJoinQueue();
                  }}
                  className="btn-brand flex-1 text-xs py-2 font-bold"
                >
                  Queue for Rematch
                </button>
                <button
                  onClick={() => {
                    setMatch(null);
                    setMatchResult(null);
                  }}
                  className="btn-secondary px-4 py-2 text-xs font-semibold"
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
    <div className="space-y-6">
      {/* Top Header */}
      <div className="pb-4 border-b border-[#1E2430]">
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#EEF1F5] tracking-tight flex items-center gap-2.5">
          <Swords className="w-6 h-6 text-[#C084FC]" /> 1v1 Competitive Arena
        </h1>
        <p className="text-xs text-[#9EABC0] mt-1">
          Synchronized algorithmic duels with live test-case telemetry, opponent progress broadcasting, and verified Elo adjustment.
        </p>
      </div>

      {/* Main Grid: Left Matchmaking & Right Private Room */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 Cols: Ranked Matchmaking */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-6 rounded-2xl bg-[#12161F] border border-[#1E2430] space-y-5 shadow-xl">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#00C8E5]" /> Ranked Matchmaking
            </h2>

            {/* Difficulty Selector */}
            <div>
              <div className="text-xs font-semibold text-[#9EABC0] mb-2.5">
                Problem Difficulty Tier
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: "EASY", label: "Easy Tier", desc: "Arrays, strings, maps", color: "#22C55E" },
                  { id: "MEDIUM", label: "Medium Tier", desc: "Trees, pointers, sliding", color: "#F59E0B" },
                  { id: "HARD", label: "Hard Tier", desc: "DP, graphs, hard constraints", color: "#F43F5E" },
                ].map((tier) => (
                  <button
                    key={tier.id}
                    onClick={() => setSelectedDifficulty(tier.id)}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      selectedDifficulty === tier.id
                        ? "bg-[#181C26] border-[#00C8E5]"
                        : "bg-[#0A0D12] border-[#232B3B] text-[#9EABC0] hover:text-white hover:bg-[#181C26]/50"
                    }`}
                  >
                    <div className="text-xs font-bold text-white flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: tier.color }} />
                      <span>{tier.label}</span>
                    </div>
                    <div className="text-[11px] text-[#9EABC0] mt-1">{tier.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Matchmaking Queue Button (Primary Action) */}
            {!isQueueing ? (
              <button
                onClick={handleJoinQueue}
                className="w-full btn-brand text-xs font-bold py-3 flex items-center justify-center gap-2"
                type="button"
              >
                <Swords className="w-4 h-4" aria-hidden="true" /> Find 1v1 Ranked Match
              </button>
            ) : (
              <div className="p-6 rounded-xl bg-[#0A0D12] border border-[#00C8E5]/30 text-center space-y-4 shadow-inner">
                {/* Radar Pulse Animation */}
                <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full bg-[#00C8E5]/20 animate-ping" />
                  <div className="relative w-12 h-12 rounded-full bg-[#00C8E5]/30 border border-[#00C8E5] flex items-center justify-center text-[#00C8E5]">
                    <Radio className="w-6 h-6 animate-pulse" />
                  </div>
                </div>

                <div className="text-xs font-mono text-white">
                  <span className="font-bold">Searching for Opponent...</span> ({formatQueueTime(queueElapsed)})
                </div>
                <p className="text-[11px] text-[#9EABC0]">
                  Matching within rating proximity (±350 Elo). Problem difficulty: {selectedDifficulty}.
                </p>
                <button
                  onClick={handleLeaveQueue}
                  className="px-4 py-1.5 rounded-lg bg-[#181C26] text-[#F43F5E] hover:bg-[#F43F5E]/15 border border-[#F43F5E]/30 text-xs font-semibold"
                >
                  Cancel Matchmaking
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right 5 Cols: Private Match Code */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded-2xl bg-[#12161F] border border-[#1E2430] space-y-5 shadow-xl">
            <h2 className="text-sm font-bold text-white flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#C084FC]" /> Private Duel Room
              </span>
              <span className="text-[11px] font-mono text-[#9EABC0]">1v1 Duel</span>
            </h2>

            {waitingDuel ? (
              <div className="p-5 rounded-xl bg-[#0A0D12] border border-[#C084FC]/40 text-center space-y-4 shadow-inner">
                <div className="relative w-12 h-12 mx-auto flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full bg-[#C084FC]/20 animate-ping" />
                  <div className="relative w-10 h-10 rounded-full bg-[#C084FC]/30 border border-[#C084FC] flex items-center justify-center text-[#C084FC]">
                    <Swords className="w-5 h-5 animate-pulse" />
                  </div>
                </div>

                <div>
                  <div className="text-xs text-[#9EABC0]">Room created! Share with your opponent:</div>
                  <div className="text-2xl font-mono font-extrabold text-white tracking-widest mt-1">
                    {waitingDuel.roomCode}
                  </div>
                  {waitingDuel.problemTitle && (
                    <div className="text-[11px] text-[#00C8E5] font-mono mt-1">
                      Problem: {waitingDuel.problemTitle}
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => handleCopyInviteLink(waitingDuel.roomCode)}
                    className="w-full py-2.5 rounded-lg bg-[#C084FC] hover:bg-[#D8B4FE] text-[#0A0D12] text-xs font-bold transition-all flex items-center justify-center gap-2"
                  >
                    {inviteCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{inviteCopied ? "Invite Link Copied!" : "Copy Duel Invite Link"}</span>
                  </button>

                  <button
                    onClick={() => {
                      setWaitingDuel(null);
                      const socket = getSocket();
                      socket.emit("battle:room:leave", { roomCode: waitingDuel.roomCode });
                    }}
                    className="w-full py-1.5 rounded-lg bg-[#181C26] text-[#F43F5E] hover:bg-[#F43F5E]/15 border border-[#F43F5E]/30 text-xs font-semibold"
                  >
                    Cancel Duel Room
                  </button>
                </div>

                <p className="text-[11px] text-[#9EABC0]">
                  Your opponent can paste this code or simply open the copied link in their browser.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs text-[#9EABC0]">
                  Create an instant private duel room or join a match initiated by a friend.
                </p>

                <button
                  onClick={handleCreateRoom}
                  className="w-full py-2.5 rounded-lg bg-[#C084FC] hover:bg-[#D8B4FE] text-[#0A0D12] text-xs font-bold transition-all flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" /> Create New Duel Room
                </button>

                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-[#1E2430]" />
                  <span className="text-[10px] font-mono uppercase text-[#9EABC0]">or enter code</span>
                  <div className="h-px flex-1 bg-[#1E2430]" />
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-[#9EABC0] block mb-1.5">
                      Enter Duel Room Code
                    </label>
                    <input
                      type="text"
                      value={roomInput}
                      onChange={(e) => setRoomInput(e.target.value.toUpperCase())}
                      placeholder="e.g. DUEL-8842"
                      className="w-full px-3.5 py-2 rounded-lg bg-[#0A0D12] border border-[#232B3B] text-xs font-mono text-white focus:outline-none focus:border-[#C084FC] uppercase tracking-wider placeholder-[#9EABC0]/50"
                    />
                  </div>

                  <button
                    onClick={handleJoinByCode}
                    disabled={!roomInput.trim()}
                    className="w-full py-2 rounded-xl bg-[#181C26] hover:bg-[#202636] border border-[#C084FC]/40 text-[#C084FC] text-xs font-bold transition-all disabled:opacity-40"
                  >
                    Join Duel Room
                  </button>
                </div>
              </div>
            )}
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
        <div className="p-8 text-center text-xs text-[#9EABC0] font-mono">
          Loading battle arena...
        </div>
      }
    >
      <BattleLobbyContent />
    </Suspense>
  );
}
