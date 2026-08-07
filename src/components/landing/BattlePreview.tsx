"use client";

import { Swords, Mic, Volume2, CheckCircle2, Clock, Users, Play, Code2 } from "lucide-react";

export function BattlePreview() {
  return (
    <section id="battle" className="py-16 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
            Experience <span className="text-gradient-purple-blue">Live Competitive Arenas</span>
          </h2>
          <p className="mt-4 text-slate-400 max-w-2xl mx-auto text-base sm:text-lg">
            Compete head-to-head in real-time. Code in isolated environments with live test execution, voice audio rooms, and dynamic leaderboards.
          </p>
        </div>

        {/* Mock Arena Frame */}
        <div className="glass-card rounded-2xl border border-surface-border overflow-hidden shadow-2xl">
          {/* Top Arena Header Bar */}
          <div className="bg-surface/90 px-6 py-3.5 border-b border-surface-border flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-rose-500 animate-ping" />
              <span className="font-mono text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Swords className="w-4 h-4 text-nexus-purpleGlow" /> 1v1 Battle Arena #8492
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Easy • Two Sum
              </span>
            </div>

            <div className="flex items-center gap-6">
              {/* Timer Widget */}
              <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-background border border-surface-border font-mono text-amber-400 text-sm font-bold">
                <Clock className="w-4 h-4" /> 09:42
              </div>

              {/* Voice Chat Widget */}
              <div className="flex items-center gap-2 bg-nexus-purple/10 border border-nexus-purple/30 px-3 py-1 rounded-lg">
                <Mic className="w-4 h-4 text-nexus-purpleGlow animate-pulse" />
                <span className="text-xs font-semibold text-nexus-purpleGlow">Voice Connected</span>
                <Volume2 className="w-4 h-4 text-slate-400 ml-1" />
              </div>
            </div>
          </div>

          {/* Main Battle Grid Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-surface-border">
            {/* Left Problem Info (3 Cols) */}
            <div className="lg:col-span-4 p-6 bg-surface/50 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-white">Problem: Two Sum</h3>
                <span className="text-xs text-slate-400">Pass Rate: 49.2%</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Given an array of integers <code className="text-nexus-cyan font-mono">nums</code> and an integer <code className="text-nexus-cyan font-mono">target</code>, return indices of the two numbers such that they add up to target.
              </p>

              <div className="space-y-2 pt-2">
                <div className="text-xs font-bold uppercase text-slate-400">Sample Test Cases</div>
                <div className="p-3 rounded-lg bg-background/80 border border-surface-border font-mono text-xs text-slate-300 space-y-1">
                  <div>Input: nums = [2,7,11,15], target = 9</div>
                  <div className="text-emerald-400">Expected Output: [0,1]</div>
                </div>
              </div>
            </div>

            {/* Center Code Editor Preview (5 Cols) */}
            <div className="lg:col-span-5 p-6 bg-background font-mono text-xs space-y-3">
              <div className="flex items-center justify-between text-slate-400 text-xs pb-2 border-b border-surface-border">
                <span className="flex items-center gap-1.5 text-white font-semibold">
                  <Code2 className="w-4 h-4 text-nexus-blue" /> solution.js
                </span>
                <span className="text-nexus-purpleGlow">JavaScript</span>
              </div>
              <pre className="text-slate-300 leading-relaxed">
                <span className="text-purple-400">function</span> <span className="text-blue-400">twoSum</span>(nums, target) &#123;<br />
                {"  "}<span className="text-purple-400">const</span> map = <span className="text-purple-400">new</span> <span className="text-yellow-400">Map</span>();<br />
                {"  "}<span className="text-purple-400">for</span> (<span className="text-purple-400">let</span> i = 0; i &lt; nums.length; i++) &#123;<br />
                {"    "}<span className="text-purple-400">const</span> diff = target - nums[i];<br />
                {"    "}<span className="text-purple-400">if</span> (map.<span className="text-blue-400">has</span>(diff)) <span className="text-purple-400">return</span> [map.<span className="text-blue-400">get</span>(diff), i];<br />
                {"    "}map.<span className="text-blue-400">set</span>(nums[i], i);<br />
                {"  "}&#125;<br />
                {"  "}<span className="text-purple-400">return</span> [];<br />
                &#125;
              </pre>

              <div className="pt-4 flex items-center justify-between border-t border-surface-border">
                <span className="text-emerald-400 flex items-center gap-1 font-sans text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4" /> 3/3 Test Cases Passed
                </span>
                <button className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-sans text-xs font-bold flex items-center gap-1">
                  <Play className="w-3.5 h-3.5" /> Submit Solution
                </button>
              </div>
            </div>

            {/* Right Opponents Live Status (3 Cols) */}
            <div className="lg:col-span-3 p-6 bg-surface/50 space-y-4">
              <div className="flex items-center justify-between border-b border-surface-border pb-3">
                <span className="text-xs font-bold uppercase text-slate-300 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-nexus-cyan" /> Opponents (2/2)
                </span>
              </div>

              {/* Player 1 (You) */}
              <div className="p-3 rounded-xl bg-nexus-purple/10 border border-nexus-purple/30 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white">alex_coder (You)</div>
                  <div className="text-[11px] text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Submitted (02:14)
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-400/20 text-amber-300">
                  #1 Rank
                </span>
              </div>

              {/* Player 2 */}
              <div className="p-3 rounded-xl bg-surface-card border border-surface-border flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-300">dev_master_99</div>
                  <div className="text-[11px] text-amber-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Passing 2/3 cases...
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-700 text-slate-300">
                  Coding
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
