import { Code2, Swords, Users, Trophy, Sparkles } from "lucide-react";

export function WhatYouCanDo() {
  return (
    <section id="features" className="py-20 border-b border-[#2C3342] bg-[#12161F]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-14 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#181C26] border border-[#2C3342] text-[11px] font-mono text-[#00C8E5] mb-3">
            <span>Core Capabilities</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#EEF1F5] tracking-tight font-sans">
            What you can do on CodeQuest
          </h2>
          <p className="mt-2 text-sm text-[#9EABC0] leading-relaxed">
            Four interconnected systems designed to turn algorithm practice into a competitive, verifiable discipline.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Card 1: Solve Problems */}
          <div className="rounded-2xl border border-[#2C3342] bg-[#15181F] p-6 space-y-4 hover:border-[#00C8E5]/40 transition-colors">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-[#00C8E5]/10 border border-[#00C8E5]/30 flex items-center justify-center text-[#00C8E5]">
                <Code2 className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#1E2430] text-[#22C55E] border border-[#22C55E]/30">
                Live Feature
              </span>
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Solve Algorithmic Problems</h3>
              <p className="text-xs text-[#9EABC0] mt-1.5 leading-relaxed">
                Multi-language Monaco editor with automated test harness evaluation in JavaScript, Python, C++, and Go. Strict execution time limits and memory quotas with detailed stack traces.
              </p>
            </div>
            {/* UI Illustration: Problem Studio */}
            <div className="p-3.5 rounded-xl bg-[#0A0D12] border border-[#1E2430] font-mono text-[11px] space-y-1.5">
              <div className="flex items-center justify-between text-[#9EABC0]/70 pb-1.5 border-b border-[#1E2430]">
                <span>problem_two_sum.ts</span>
                <span className="text-[#00C8E5]">2000ms sandbox</span>
              </div>
              <div className="text-[#22C55E]">✓ Test Case 1: [2,7,11,15], target=9 → Passed (14ms)</div>
              <div className="text-[#22C55E]">✓ Test Case 2: [3,2,4], target=6 → Passed (19ms)</div>
            </div>
          </div>

          {/* Card 2: 1v1 Battles */}
          <div className="rounded-2xl border border-[#2C3342] bg-[#15181F] p-6 space-y-4 hover:border-[#00C8E5]/40 transition-colors">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-[#00C8E5]/10 border border-[#00C8E5]/30 flex items-center justify-center text-[#00C8E5]">
                <Swords className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#1E2430] text-[#22C55E] border border-[#22C55E]/30">
                Live Feature
              </span>
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">1v1 Synchronized Battles</h3>
              <p className="text-xs text-[#9EABC0] mt-1.5 leading-relaxed">
                Match with coders of similar skill in real time. Race to write passing solutions on identical problem sets with live opponent test-pass meters and instant automated Elo updates.
              </p>
            </div>
            {/* UI Illustration: Battle Arena Telemetry */}
            <div className="p-3.5 rounded-xl bg-[#0A0D12] border border-[#1E2430] font-mono text-[11px] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-white font-bold">You (1850 Elo)</span>
                <span className="text-[#F43F5E] font-bold">Opponent (1820 Elo)</span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#1E2430] flex overflow-hidden">
                <div className="h-full bg-[#22C55E] w-3/3" title="You: 3/3" />
                <div className="h-full bg-[#F59E0B] w-2/3 opacity-50" title="Opponent: 2/3" />
              </div>
              <div className="text-[10px] text-[#9EABC0] flex justify-between">
                <span>All tests passed (3/3)</span>
                <span>Opponent: 2/3 tests passed</span>
              </div>
            </div>
          </div>

          {/* Card 3: Communities & Voice */}
          <div className="rounded-2xl border border-[#2C3342] bg-[#15181F] p-6 space-y-4 hover:border-[#00C8E5]/40 transition-colors">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-[#C084FC]/10 border border-[#C084FC]/30 flex items-center justify-center text-[#C084FC]">
                <Users className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#1E2430] text-[#22C55E] border border-[#22C55E]/30">
                Live Feature
              </span>
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Guilds with Chat & Voice Lounges</h3>
              <p className="text-xs text-[#9EABC0] mt-1.5 leading-relaxed">
                Join developer communities with Discord-style channels. Share syntax-highlighted code snippets and hop into WebRTC audio rooms powered by LiveKit to talk through complex algorithm design.
              </p>
            </div>
            {/* UI Illustration: Voice Lounge */}
            <div className="p-3.5 rounded-xl bg-[#0A0D12] border border-[#1E2430] font-mono text-[11px] space-y-2">
              <div className="flex items-center justify-between text-[#9EABC0]">
                <span>🔊 Arena Lounge (Voice)</span>
                <span className="text-[#22C55E] text-[10px]">3 Connected</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-ping" />
                <span className="text-white font-semibold">alex_coder:</span>
                <span className="text-[#9EABC0] truncate">"Use a monotonic deque for sliding window"</span>
              </div>
            </div>
          </div>

          {/* Card 4: Rating & Leaderboard */}
          <div className="rounded-2xl border border-[#2C3342] bg-[#15181F] p-6 space-y-4 hover:border-[#00C8E5]/40 transition-colors">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-[#FBBF24]/10 border border-[#FBBF24]/30 flex items-center justify-center text-[#FBBF24]">
                <Trophy className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#1E2430] text-[#22C55E] border border-[#22C55E]/30">
                Live Feature
              </span>
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Elo Rating & Verified Leaderboards</h3>
              <p className="text-xs text-[#9EABC0] mt-1.5 leading-relaxed">
                Calibration begins at 1200 Elo. Progress from Bronze through Diamond and Apex tiers. All match histories and problem solves are verifiably signed and tied to your permanent developer identity.
              </p>
            </div>
            {/* UI Illustration: Leaderboard standings */}
            <div className="p-3.5 rounded-xl bg-[#0A0D12] border border-[#1E2430] font-mono text-[11px] space-y-1.5">
              <div className="flex justify-between text-white font-bold">
                <span>#1 sarah_apex</span>
                <span className="text-[#00C8E5]">2100 Elo (Apex)</span>
              </div>
              <div className="flex justify-between text-[#9EABC0]">
                <span>#2 alex_coder</span>
                <span className="text-[#C084FC]">1874 Elo (Diamond I)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Unbuilt Features Labeled 'Coming soon' */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl border border-[#212632] bg-[#15181F]/40 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-[#EEF1F5]">AST Plagiarism Classifier</div>
              <div className="text-[11px] text-[#9EABC0]">Tokenized syntax-tree similarity detection across simultaneous contest submissions.</div>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#1E2430] text-[#9EABC0] border border-[#2B3547] shrink-0 ml-3">
              Coming soon
            </span>
          </div>

          <div className="p-4 rounded-xl border border-[#212632] bg-[#15181F]/40 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-[#EEF1F5]">Collegiate Division Leagues</div>
              <div className="text-[11px] text-[#9EABC0]">Inter-university seasons and weekly hackathons with verified academic credentials.</div>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#1E2430] text-[#9EABC0] border border-[#2B3547] shrink-0 ml-3">
              Coming soon
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
