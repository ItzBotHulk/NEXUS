"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Code2, CheckCircle2, Swords, Filter, ArrowUpDown, Play, Terminal } from "lucide-react";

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
    const matchesSearch =
      prob.title.toLowerCase().includes(search.toLowerCase()) ||
      prob.category.toLowerCase().includes(search.toLowerCase());
    const matchesDifficulty = selectedDifficulty === "ALL" || prob.difficulty === selectedDifficulty;
    const matchesCategory = selectedCategory === "ALL" || prob.category === selectedCategory;
    return matchesSearch && matchesDifficulty && matchesCategory;
  });

  return (
    <div className="space-y-8 select-none">
      {/* Page Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-canvas-border">
        <div>
          <div className="flex items-center gap-2 mb-2 font-mono text-[11px] uppercase tracking-widest text-volt">
            <span className="w-2 h-2 rounded-full bg-volt" />
            [// DATABASE // MATRIX_01]
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-editorial-white tracking-tight flex items-center gap-3">
            <Terminal className="w-7 h-7 text-volt" /> Competitive Problem Library
          </h1>
          <p className="text-xs font-mono text-editorial-muted mt-1">
            Master data structures & algorithms. Solve in isolated runner sandbox or wager rating in 1v1 duels.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/battle"
            className="px-5 py-2.5 rounded-xl font-mono font-bold text-xs uppercase tracking-wider text-canvas bg-volt hover:bg-volt-hover shadow-volt transition-all flex items-center gap-2"
          >
            <Swords className="w-4 h-4" /> Start 1v1 Battle
          </Link>
        </div>
      </div>

      {/* Filter Controls Bar */}
      <div className="p-4 rounded-2xl bg-canvas-card border border-canvas-hairline flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-3.5 h-3.5 text-editorial-dim absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search problems, topics... ⌘K"
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-canvas-subtle border border-canvas-border text-xs font-mono text-editorial-white placeholder-editorial-dim focus:outline-none focus:border-volt transition-all"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-1 bg-canvas-subtle p-1 rounded-xl border border-canvas-border font-mono text-xs">
            {["ALL", "EASY", "MEDIUM", "HARD"].map((diff) => (
              <button
                key={diff}
                onClick={() => setSelectedDifficulty(diff)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  selectedDifficulty === diff
                    ? "bg-volt text-canvas shadow-volt-sm font-bold"
                    : "text-editorial-muted hover:text-editorial-white"
                }`}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Problem High-Density Data Table */}
      <div className="rounded-2xl bg-canvas-card border border-canvas-hairline overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-editorial-muted font-mono">
            <thead className="bg-canvas-subtle text-editorial-dim uppercase border-b border-canvas-border text-[10px] tracking-wider">
              <tr>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6">Title</th>
                <th className="py-4 px-6">Category</th>
                <th className="py-4 px-6">Difficulty</th>
                <th className="py-4 px-6">Acceptance</th>
                <th className="py-4 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-canvas-border">
              {filteredProblems.map((prob) => (
                <tr
                  key={prob.id}
                  className="hover:bg-canvas-float/70 transition-colors group"
                >
                  <td className="py-4 px-6">
                    {prob.solved ? (
                      <CheckCircle2 className="w-4 h-4 text-combat-easy" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-canvas-border" />
                    )}
                  </td>
                  <td className="py-4 px-6 font-bold text-editorial-white font-display text-sm group-hover:text-volt transition-colors">
                    <Link href={`/problems/${prob.slug}`} className="hover:underline">
                      {prob.title}
                    </Link>
                  </td>
                  <td className="py-4 px-6 text-editorial-muted">
                    <span className="px-2 py-0.5 rounded bg-canvas-subtle border border-canvas-border text-[11px]">
                      {prob.category}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <span
                      className={`px-2.5 py-0.5 rounded text-[10px] font-bold ${
                        prob.difficulty === "EASY"
                          ? "bg-combat-easy/10 text-combat-easy border border-combat-easy/30"
                          : prob.difficulty === "MEDIUM"
                          ? "bg-combat-medium/10 text-combat-medium border border-combat-medium/30"
                          : "bg-combat-hard/10 text-combat-hard border border-combat-hard/30"
                      }`}
                    >
                      {prob.difficulty}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-editorial-muted">
                    {prob.acceptanceRate}
                  </td>
                  <td className="py-4 px-6 text-right">
                    <Link
                      href={`/problems/${prob.slug}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-canvas-subtle hover:bg-volt hover:text-canvas border border-canvas-hairline font-bold text-[11px] text-editorial-white transition-all"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      Solve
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
