"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Code2, CheckCircle2, Flame, Filter, ArrowUpDown, Play } from "lucide-react";

const problemsList = [
  {
    id: "prob-1",
    slug: "two-sum",
    title: "Two Sum",
    difficulty: "EASY",
    category: "Arrays & Hashing",
    acceptanceRate: "49.2%",
    solved: true,
  },
  {
    id: "prob-2",
    slug: "valid-anagram",
    title: "Valid Anagram",
    difficulty: "EASY",
    category: "Strings",
    acceptanceRate: "63.4%",
    solved: true,
  },
  {
    id: "prob-3",
    slug: "longest-substring-without-repeating-characters",
    title: "Longest Substring Without Repeating Characters",
    difficulty: "MEDIUM",
    category: "Sliding Window",
    acceptanceRate: "34.5%",
    solved: false,
  },
  {
    id: "prob-4",
    slug: "binary-search",
    title: "Binary Search",
    difficulty: "EASY",
    category: "Algorithms",
    acceptanceRate: "56.8%",
    solved: true,
  },
  {
    id: "prob-5",
    slug: "reverse-linked-list",
    title: "Reverse Linked List",
    difficulty: "EASY",
    category: "Linked List",
    acceptanceRate: "74.1%",
    solved: false,
  },
  {
    id: "prob-6",
    slug: "container-with-most-water",
    title: "Container With Most Water",
    difficulty: "MEDIUM",
    category: "Two Pointers",
    acceptanceRate: "54.3%",
    solved: false,
  },
  {
    id: "prob-7",
    slug: "trapping-rain-water",
    title: "Trapping Rain Water",
    difficulty: "HARD",
    category: "Two Pointers",
    acceptanceRate: "59.8%",
    solved: false,
  },
];

export default function ProblemLibraryPage() {
  const [search, setSearch] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("ALL");
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  const filteredProblems = problemsList.filter((prob) => {
    const matchesSearch = prob.title.toLowerCase().includes(search.toLowerCase()) || prob.category.toLowerCase().includes(search.toLowerCase());
    const matchesDifficulty = selectedDifficulty === "ALL" || prob.difficulty === selectedDifficulty;
    const matchesCategory = selectedCategory === "ALL" || prob.category === selectedCategory;
    return matchesSearch && matchesDifficulty && matchesCategory;
  });

  return (
    <div className="space-y-8">
      {/* Page Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-surface-border">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <Code2 className="w-8 h-8 text-nexus-purpleGlow" /> Competitive Problem Library
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Master data structures & algorithms. Solve solo or challenge peers in real-time battles.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/battle"
            className="px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-nexus-purple to-nexus-blue hover:opacity-95 shadow-glow-purple flex items-center gap-2"
          >
            <Flame className="w-4 h-4 text-amber-400" /> Start 1v1 Battle
          </Link>
        </div>
      </div>

      {/* Filter Controls Bar */}
      <div className="glass-card p-4 rounded-2xl border border-surface-border flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search problems or topics..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-background/80 border border-surface-border text-xs text-white placeholder-slate-500 focus:outline-none focus:border-nexus-purple transition-all"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Difficulty Dropdown / Buttons */}
          <div className="flex items-center gap-1 bg-background/80 p-1 rounded-xl border border-surface-border">
            {["ALL", "EASY", "MEDIUM", "HARD"].map((diff) => (
              <button
                key={diff}
                onClick={() => setSelectedDifficulty(diff)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  selectedDifficulty === diff
                    ? "bg-nexus-purple text-white shadow-glow-purple"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Problem High-Density Data Table */}
      <div className="glass-card rounded-2xl border border-surface-border overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-surface/90 text-slate-400 uppercase font-mono border-b border-surface-border text-[11px]">
              <tr>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6">Title</th>
                <th className="py-4 px-6">Category</th>
                <th className="py-4 px-6">Difficulty</th>
                <th className="py-4 px-6">Acceptance</th>
                <th className="py-4 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {filteredProblems.map((prob) => (
                <tr
                  key={prob.id}
                  className="hover:bg-surface-hover/80 transition-colors group"
                >
                  <td className="py-4 px-6">
                    {prob.solved ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-slate-600" />
                    )}
                  </td>
                  <td className="py-4 px-6 font-bold text-white group-hover:text-nexus-purpleGlow transition-colors">
                    <Link href={`/problems/${prob.slug}`}>{prob.title}</Link>
                  </td>
                  <td className="py-4 px-6 font-mono text-slate-400">{prob.category}</td>
                  <td className="py-4 px-6">
                    <span
                      className={`px-2.5 py-1 rounded-md text-[10px] font-bold ${
                        prob.difficulty === "EASY"
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : prob.difficulty === "MEDIUM"
                          ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                          : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                      }`}
                    >
                      {prob.difficulty}
                    </span>
                  </td>
                  <td className="py-4 px-6 font-mono text-slate-300">{prob.acceptanceRate}</td>
                  <td className="py-4 px-6 text-right">
                    <Link
                      href={`/problems/${prob.slug}`}
                      className="px-3.5 py-1.5 rounded-lg bg-surface-card hover:bg-nexus-purple hover:text-white border border-surface-border text-xs font-semibold text-slate-200 transition-all inline-flex items-center gap-1"
                    >
                      <Play className="w-3 h-3 text-nexus-blue group-hover:text-white" /> Solve
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
