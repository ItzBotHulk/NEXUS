"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Code2, CheckCircle2, Flame, Filter, RefreshCw, AlertCircle, Play } from "lucide-react";

interface Problem {
  id: string;
  slug: string;
  title: string;
  difficulty: "EASY" | "MEDIUM" | "HARD" | string;
  category: string;
  acceptanceRate: number;
  solved?: boolean;
}

export default function ProblemLibraryPage() {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("ALL");
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  const fetchProblems = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/problems");
      if (!res.ok) {
        throw new Error("Failed to fetch problems");
      }
      const data: Problem[] = await res.json();
      setProblems(data);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "An error occurred while loading problems.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProblems();
  }, []);

  const categories = Array.from(new Set(problems.map((p) => p.category))).filter(Boolean);

  const filteredProblems = problems.filter((prob) => {
    const matchesSearch =
      prob.title.toLowerCase().includes(search.toLowerCase()) ||
      prob.category.toLowerCase().includes(search.toLowerCase()) ||
      prob.slug.toLowerCase().includes(search.toLowerCase());
    const matchesDifficulty = selectedDifficulty === "ALL" || prob.difficulty.toUpperCase() === selectedDifficulty;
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
            className="px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-nexus-purple to-nexus-blue hover:opacity-95 shadow-glow-purple flex items-center gap-2 transition-all hover:scale-105"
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

        {/* Dropdown Filters */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Difficulty Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="px-3 py-2 rounded-xl bg-background/80 border border-surface-border text-xs text-slate-300 font-semibold focus:outline-none focus:border-nexus-purple"
            >
              <option value="ALL">All Difficulties</option>
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
            </select>
          </div>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 rounded-xl bg-background/80 border border-surface-border text-xs text-slate-300 font-semibold focus:outline-none focus:border-nexus-purple"
          >
            <option value="ALL">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <button
            onClick={fetchProblems}
            title="Refresh problems"
            className="p-2 rounded-xl bg-surface-card hover:bg-surface-hover border border-surface-border text-slate-400 hover:text-white transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-nexus-cyan" : ""}`} />
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchProblems}
            className="px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-white font-bold"
          >
            Retry
          </button>
        </div>
      )}

      {/* Problems Table View */}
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
              {loading ? (
                // Skeletons
                Array.from({ length: 6 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="py-4 px-6">
                      <div className="w-4 h-4 rounded-full bg-surface-border/60" />
                    </td>
                    <td className="py-4 px-6">
                      <div className="h-4 w-48 rounded bg-surface-border/60" />
                    </td>
                    <td className="py-4 px-6">
                      <div className="h-4 w-28 rounded bg-surface-border/60" />
                    </td>
                    <td className="py-4 px-6">
                      <div className="h-5 w-16 rounded bg-surface-border/60" />
                    </td>
                    <td className="py-4 px-6">
                      <div className="h-4 w-12 rounded bg-surface-border/60" />
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="h-7 w-20 rounded-lg bg-surface-border/60 ml-auto" />
                    </td>
                  </tr>
                ))
              ) : filteredProblems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500 font-mono">
                    No problems match your current filter query.
                  </td>
                </tr>
              ) : (
                filteredProblems.map((prob) => (
                  <tr key={prob.id} className="hover:bg-surface-hover/80 transition-colors group">
                    <td className="py-4 px-6">
                      {prob.solved ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <div className="w-2.5 h-2.5 rounded-full bg-slate-600 group-hover:bg-slate-500" />
                      )}
                    </td>
                    <td className="py-4 px-6 font-bold text-white group-hover:text-nexus-purpleGlow transition-colors">
                      <Link href={`/problems/${prob.slug}`} className="hover:underline">
                        {prob.title}
                      </Link>
                    </td>
                    <td className="py-4 px-6 text-slate-400 font-mono text-[11px]">{prob.category}</td>
                    <td className="py-4 px-6">
                      <span
                        className={`px-2.5 py-1 rounded text-[10px] font-bold ${
                          prob.difficulty.toUpperCase() === "EASY"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : prob.difficulty.toUpperCase() === "MEDIUM"
                            ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                            : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                        }`}
                      >
                        {prob.difficulty}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-mono text-slate-400">{prob.acceptanceRate || 50}%</td>
                    <td className="py-4 px-6 text-right">
                      <Link
                        href={`/problems/${prob.slug}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-card hover:bg-nexus-purple/20 border border-surface-border text-slate-300 hover:text-nexus-purpleGlow transition-all"
                      >
                        <Play className="w-3 h-3 fill-current" /> Solve
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
