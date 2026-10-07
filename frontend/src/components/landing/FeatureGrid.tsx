"use client";

import { Swords, Users, Edit3, Trophy, Terminal, Mic, ShieldCheck, Zap } from "lucide-react";

const features = [
  {
    icon: Swords,
    title: "Coding Battle Arenas",
    description: "Compete in 1v1 duels, 2-4 player party rooms, or public matchmaking lobbies with real-time timers and hidden opponent code.",
    color: "text-nexus-purpleGlow",
    bg: "bg-nexus-purple/10",
  },
  {
    icon: Users,
    title: "Pair Programming Studio",
    description: "Share a Monaco Editor live with collaborative cursors powered by Yjs CRDT synchronization and built-in voice chat.",
    color: "text-nexus-blue",
    bg: "bg-nexus-blue/10",
  },
  {
    icon: Edit3,
    title: "Code & Draw Mode",
    description: "One player explains algorithms using an Excalidraw collaborative whiteboard while others guess and implement solutions.",
    color: "text-nexus-cyan",
    bg: "bg-nexus-cyan/10",
  },
  {
    icon: Terminal,
    title: "Discord-Inspired Hubs",
    description: "Create or join developer communities with text channels (#general, #algorithms, #interview-prep) and WebRTC voice rooms.",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
  },
  {
    icon: Trophy,
    title: "NEXUS Rating & ELO",
    description: "Ascend through Bronze to NEXUS Elite ranks. Earn XP, badges, unlock achievements, and climb global leaderboards.",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
  },
  {
    icon: Zap,
    title: "Sandboxed Multi-Language Execution",
    description: "Lightning-fast execution in JavaScript, Python, C++, Java, and Go with isolated runner sandboxes and rate limiting.",
    color: "text-rose-400",
    bg: "bg-rose-500/10",
  },
];

export function FeatureGrid() {
  return (
    <section id="features" className="py-20 bg-surface/30 border-y border-surface-border/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
            Built for <span className="text-gradient-purple-blue">Modern Software Developers</span>
          </h2>
          <p className="mt-4 text-slate-400 max-w-2xl mx-auto text-base sm:text-lg">
            Everything you need to sharpen algorithm skills, interview collaboratively, and build lasting competitive developer networks.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((item, idx) => (
            <div
              key={idx}
              className="glass-card p-8 rounded-2xl border border-surface-border hover:border-nexus-purple/50 transition-all duration-300 hover:-translate-y-1.5 group"
            >
              <div className={`w-12 h-12 rounded-xl ${item.bg} flex items-center justify-center mb-6 border border-surface-border group-hover:scale-110 transition-transform`}>
                <item.icon className={`w-6 h-6 ${item.color}`} />
              </div>
              <h3 className="text-xl font-bold text-white mb-3 group-hover:text-nexus-purpleGlow transition-colors">
                {item.title}
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
