"use client";

import { useState, useEffect } from "react";
import { Swords, Users, Clock, Flame, Mic, MicOff, Volume2, VolumeX, Play, Copy, Check, Shield, Code2, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function BattleLobbyPage() {
  const { data: session } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session?.user && (session.user as { role?: string }).role === "COMPANY") {
      router.push("/company/dashboard");
    }
  }, [session, router]);
  const [roomCode, setRoomCode] = useState("NEXUS-8492");
  const [copied, setCopied] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isDeafened, setIsDeafened] = useState(false);
  const [difficulty, setDifficulty] = useState("EASY");
  const [category, setCategory] = useState("Arrays & Hashing");
  const [gameMode, setGameMode] = useState("1v1");
  const [timer, setTimer] = useState(15);
  const [gameStarted, setGameStarted] = useState(false);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(roomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const players = [
    { name: "alex_coder (Host)", rank: "DIAMOND I", rating: 1850, isReady: true, isHost: true },
    { name: "dev_master_99", rank: "PLATINUM", rating: 1640, isReady: isReady, isHost: false },
  ];

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-surface-border">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <Swords className="w-8 h-8 text-nexus-purpleGlow" /> Competitive Battle Lobby
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time multiplayer coding arena. Configure room parameters, invite peers, and battle head-to-head.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleCopyCode}
            className="px-4 py-2 rounded-xl bg-surface-card hover:bg-surface-hover border border-surface-border text-xs font-mono font-bold text-slate-200 transition-all flex items-center gap-2"
          >
            <span>Room Code: <strong className="text-nexus-cyan">{roomCode}</strong></span>
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
          </button>
        </div>
      </div>

      {/* Main Grid: Left Controls & Right Participants */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left 7 Cols: Room Settings & Host Controls */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-card p-6 rounded-2xl border border-surface-border space-y-6">
            <h2 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Shield className="w-4 h-4 text-nexus-purpleGlow" /> Battle Room Parameters
            </h2>

            {/* Game Mode Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Game Mode</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { id: "1v1", label: "1v1 Duel", icon: Swords },
                  { id: "room", label: "2-4 Room", icon: Users },
                  { id: "pair", label: "Pair Code", icon: Code2 },
                  { id: "draw", label: "Code & Draw", icon: RefreshCw },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    onClick={() => setGameMode(mode.id)}
                    className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all ${
                      gameMode === mode.id
                        ? "bg-nexus-purple/20 border-nexus-purple text-nexus-purpleGlow shadow-glow-purple"
                        : "bg-background/60 border-surface-border text-slate-400 hover:text-white"
                    }`}
                  >
                    <mode.icon className="w-4 h-4" />
                    <span>{mode.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty & Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-surface-border text-xs text-white font-bold focus:outline-none"
                >
                  <option value="EASY">Easy</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HARD">Hard</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Timer Duration</label>
                <select
                  value={timer}
                  onChange={(e) => setTimer(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-background border border-surface-border text-xs text-white font-bold focus:outline-none"
                >
                  <option value={10}>10 Minutes</option>
                  <option value={15}>15 Minutes</option>
                  <option value={20}>20 Minutes</option>
                  <option value={30}>30 Minutes</option>
                </select>
              </div>
            </div>

            {/* Voice Room Status & Audio Controls */}
            <div className="p-4 rounded-xl bg-background/80 border border-surface-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-nexus-purple/10 border border-nexus-purple/30 flex items-center justify-center text-nexus-purpleGlow">
                  <Mic className="w-4 h-4 animate-pulse" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Voice Audio Channel</div>
                  <div className="text-[10px] text-emerald-400 font-mono">WebRTC Connected (2 Active)</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className={`p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                    isMuted ? "bg-rose-500/20 text-rose-400 border-rose-500/30" : "bg-surface-card text-slate-300 border-surface-border"
                  }`}
                  title={isMuted ? "Unmute Mic" : "Mute Mic"}
                >
                  {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => setIsDeafened(!isDeafened)}
                  className={`p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                    isDeafened ? "bg-rose-500/20 text-rose-400 border-rose-500/30" : "bg-surface-card text-slate-300 border-surface-border"
                  }`}
                  title={isDeafened ? "Undeafen Audio" : "Deafen Audio"}
                >
                  {isDeafened ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Participants & Launch Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-card p-6 rounded-2xl border border-surface-border space-y-4">
            <div className="flex items-center justify-between border-b border-surface-border pb-3">
              <span className="text-xs font-bold uppercase text-slate-300 flex items-center gap-2">
                <Users className="w-4 h-4 text-nexus-cyan" /> Lobby Players (2/2)
              </span>
              <span className="text-[10px] text-emerald-400 font-mono font-bold">Match Ready</span>
            </div>

            <div className="space-y-3">
              {players.map((p, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-background/60 border border-surface-border flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-nexus-purple to-nexus-blue flex items-center justify-center font-bold text-xs text-white">
                      {p.name[0].toUpperCase()}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">{p.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{p.rank} • {p.rating} ELO</div>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded text-[10px] font-bold ${
                      p.isReady ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                    }`}
                  >
                    {p.isReady ? "Ready" : "Waiting"}
                  </span>
                </div>
              ))}
            </div>

            {/* Launch Match Button */}
            <div className="pt-4 border-t border-surface-border space-y-3">
              <button
                onClick={() => setIsReady(!isReady)}
                className={`w-full py-3 rounded-xl text-xs font-bold transition-all border ${
                  isReady
                    ? "bg-emerald-600/20 text-emerald-400 border-emerald-500/40"
                    : "bg-surface-card hover:bg-surface-hover text-slate-200 border-surface-border"
                }`}
              >
                {isReady ? "✓ You are Ready!" : "Toggle Ready Status"}
              </button>

              <Link
                href="/problems/two-sum"
                className="w-full py-3.5 rounded-xl text-sm font-extrabold text-white bg-gradient-to-r from-nexus-purple via-indigo-600 to-nexus-blue hover:opacity-95 shadow-glow-purple flex items-center justify-center gap-2 transition-all hover:scale-105"
              >
                <Play className="w-4 h-4 fill-white" /> Start Competitive Match Now
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
