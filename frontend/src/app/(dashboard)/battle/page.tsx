"use client";

import { useState, useEffect } from "react";
import { Swords, Users, Clock, Flame, Mic, MicOff, Volume2, VolumeX, Play, Copy, Check, Shield, Code2, RefreshCw, Radio } from "lucide-react";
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
    <div className="space-y-8 select-none">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-canvas-border">
        <div>
          <div className="flex items-center gap-2 mb-2 font-mono text-[11px] uppercase tracking-widest text-volt">
            <Radio className="w-3.5 h-3.5 animate-pulse text-volt" />
            [// MATCHMAKER // ARENA_CONTROL]
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-editorial-white tracking-tight flex items-center gap-3">
            <Swords className="w-7 h-7 text-volt" /> Competitive Battle Lobby
          </h1>
          <p className="text-xs font-mono text-editorial-muted mt-1">
            Real-time multiplayer coding arena. Configure room parameters, invite peers, and battle head-to-head.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleCopyCode}
            className="px-4 py-2 rounded-xl bg-canvas-card hover:bg-canvas-float border border-canvas-hairline text-xs font-mono font-bold text-editorial-white transition-all flex items-center gap-2"
          >
            <span>Room Code: <strong className="text-volt">{roomCode}</strong></span>
            {copied ? <Check className="w-3.5 h-3.5 text-combat-easy" /> : <Copy className="w-3.5 h-3.5 text-editorial-dim" />}
          </button>
        </div>
      </div>

      {/* Main Grid: Left Controls & Right Participants */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left 7 Cols: Room Settings & Host Controls */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl bg-canvas-card border border-canvas-hairline p-6 space-y-6">
            <h2 className="text-xs font-mono font-bold text-editorial-white uppercase tracking-widest flex items-center gap-2">
              <Shield className="w-4 h-4 text-volt" /> Battle Room Parameters
            </h2>

            {/* Game Mode Selector */}
            <div>
              <label className="block text-[10px] font-mono font-bold text-editorial-dim uppercase mb-2">
                Game Mode
              </label>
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
                    className={`p-3 rounded-xl border text-xs font-mono font-bold flex flex-col items-center gap-1.5 transition-all ${
                      gameMode === mode.id
                        ? "bg-volt/10 border-volt text-volt shadow-volt-sm"
                        : "bg-canvas-subtle border-canvas-border text-editorial-dim hover:text-editorial-white"
                    }`}
                  >
                    <mode.icon className="w-4 h-4" />
                    <span>{mode.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty & Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-xs">
              <div>
                <label className="block text-[10px] font-bold text-editorial-dim uppercase mb-2">
                  Difficulty
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-canvas-subtle border border-canvas-border text-editorial-white font-bold focus:outline-none focus:border-volt"
                >
                  <option value="EASY">Easy</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HARD">Hard</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-editorial-dim uppercase mb-2">
                  Timer Duration
                </label>
                <select
                  value={timer}
                  onChange={(e) => setTimer(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-canvas-subtle border border-canvas-border text-editorial-white font-bold focus:outline-none focus:border-volt"
                >
                  <option value={10}>10 Minutes</option>
                  <option value={15}>15 Minutes</option>
                  <option value={20}>20 Minutes</option>
                  <option value={30}>30 Minutes</option>
                </select>
              </div>
            </div>

            {/* Voice Room Status & Audio Controls */}
            <div className="p-4 rounded-xl bg-canvas-subtle border border-canvas-border flex items-center justify-between font-mono">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-canvas-card border border-canvas-hairline flex items-center justify-center text-volt">
                  <Mic className="w-4 h-4 animate-pulse" />
                </div>
                <div>
                  <div className="text-xs font-bold text-editorial-white">Voice Audio Channel</div>
                  <div className="text-[10px] text-combat-easy">WebRTC Opus // 48kHz (2 Active)</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className={`p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                    isMuted ? "bg-combat-hard/15 text-combat-hard border-combat-hard/30" : "bg-canvas-card text-editorial-muted border-canvas-hairline hover:text-editorial-white"
                  }`}
                  title={isMuted ? "Unmute Mic" : "Mute Mic"}
                >
                  {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => setIsDeafened(!isDeafened)}
                  className={`p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                    isDeafened ? "bg-combat-hard/15 text-combat-hard border-combat-hard/30" : "bg-canvas-card text-editorial-muted border-canvas-hairline hover:text-editorial-white"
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
          <div className="rounded-2xl bg-canvas-card border border-canvas-hairline p-6 space-y-4 font-mono">
            <div className="flex items-center justify-between border-b border-canvas-border pb-3">
              <span className="text-xs font-bold uppercase text-editorial-white flex items-center gap-2">
                <Users className="w-4 h-4 text-volt" /> Lobby Roster (2/2)
              </span>
              <span className="text-[10px] text-combat-easy font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-combat-easy animate-pulse" />
                MATCH READY
              </span>
            </div>

            <div className="space-y-3">
              {players.map((p, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-canvas-subtle border border-canvas-border flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-canvas-card border border-canvas-hairline flex items-center justify-center font-bold text-xs text-volt">
                      {p.name[0].toUpperCase()}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-editorial-white font-sans">{p.name}</div>
                      <div className="text-[10px] text-editorial-dim">{p.rank} • {p.rating} ELO</div>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded text-[10px] font-bold ${
                      p.isReady
                        ? "bg-combat-easy/10 text-combat-easy border border-combat-easy/30"
                        : "bg-combat-medium/10 text-combat-medium border border-combat-medium/30"
                    }`}
                  >
                    {p.isReady ? "Ready" : "Waiting"}
                  </span>
                </div>
              ))}
            </div>

            {/* Launch Match Button */}
            <div className="pt-4 border-t border-canvas-border space-y-3">
              <button
                onClick={() => setIsReady(!isReady)}
                className={`w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border ${
                  isReady
                    ? "bg-combat-easy/15 text-combat-easy border-combat-easy/30"
                    : "bg-canvas-subtle hover:bg-canvas-float text-editorial-muted hover:text-editorial-white border-canvas-border"
                }`}
              >
                {isReady ? "✓ You are Ready!" : "Toggle Ready Status"}
              </button>

              <Link
                href="/problems/two-sum"
                className="w-full py-3.5 rounded-xl text-xs font-bold uppercase tracking-wider text-canvas bg-volt hover:bg-volt-hover shadow-volt flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
              >
                <Play className="w-4 h-4 fill-canvas" /> Launch 1v1 Arena
              </Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
