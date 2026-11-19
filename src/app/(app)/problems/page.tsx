"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  Code2,
  CheckCircle2,
  Circle,
  Clock,
  Target,
  ArrowRight,
  Flame,
  Bookmark,
  BookmarkCheck,
  Swords,
  Shuffle,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Layers,
  Filter,
  X,
  Share2,
  Copy,
  Check,
} from "lucide-react";
import { LoadingState, EmptyState, ErrorState, Badge } from "@/components/ui";

interface Problem {
  id: string;
  slug: string;
  title: string;
  difficulty: "EASY" | "MEDIUM" | "HARD" | string;
  category: string;
  acceptanceRate: number;
  tags?: string[];
  solved?: boolean;
  status?: "SOLVED" | "ATTEMPTED" | "UNSOLVED";
}

const STUDY_PLANS = [
  { id: "all", title: "All Problems", count: 10 },
  { id: "top75", title: "Top 75 Interview Algorithms", count: 7, slugs: ["two-sum", "valid-anagram", "binary-search", "longest-substring-without-repeating-characters", "reverse-linked-sublist", "validate-bst", "trapping-rainwater-elevation"] },
  { id: "dp", title: "Dynamic Programming Mastery", count: 2, slugs: ["minimum-coins-exact-change", "trapping-rainwater-elevation"] },
  { id: "graphs", title: "Graph Theory Essentials", count: 2, slugs: ["validate-bst", "word-ladder-transformation"] },
  { id: "blind50", title: "Blind 50 Core Patterns", count: 5, slugs: ["two-sum", "binary-search", "longest-substring-without-repeating-characters", "monotonic-temperature-trend", "validate-bst"] },
];

function ProblemLibraryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [problems, setProblems] = useState<Problem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // URL state synchronization
  const initialSearch = searchParams.get("search") || "";
  const initialDiff = searchParams.get("diff") || "ALL";
  const initialTag = searchParams.get("tag") || "ALL";
  const initialStatus = searchParams.get("status") || "ALL";
  const initialPlan = searchParams.get("plan") || "all";
  const initialPage = parseInt(searchParams.get("page") || "1", 10);
  const initialSort = searchParams.get("sort") || "default";

  const [search, setSearch] = useState(initialSearch);
  const [selectedDifficulty, setSelectedDifficulty] = useState(initialDiff);
  const [selectedTags, setSelectedTags] = useState<string[]>(initialTag === "ALL" ? [] : initialTag.split(","));
  const [selectedStatus, setSelectedStatus] = useState(initialStatus);
  const [selectedPlan, setSelectedPlan] = useState(initialPlan);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [sortBy, setSortBy] = useState(initialSort);

  // Local storage bookmarks
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set());
  const [copiedDuelSlug, setCopiedDuelSlug] = useState<string | null>(null);

  // Load bookmarks from local storage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("nexus:bookmarked_problems");
      if (saved) {
        setBookmarks(new Set(JSON.parse(saved)));
      }
    } catch {}
  }, []);

  const toggleBookmark = (slug: string) => {
    setBookmarks((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      try {
        localStorage.setItem("nexus:bookmarked_problems", JSON.stringify(Array.from(next)));
      } catch {}
      return next;
    });
  };

  const copyDuelLink = (slug: string) => {
    const duelUrl = `${window.location.origin}/battle?problem=${slug}`;
    navigator.clipboard.writeText(duelUrl);
    setCopiedDuelSlug(slug);
    setTimeout(() => setCopiedDuelSlug(null), 2500);
  };

  // Sync state changes to URL query parameters
  useEffect(() => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (selectedDifficulty !== "ALL") params.set("diff", selectedDifficulty);
    if (selectedTags.length > 0) params.set("tag", selectedTags.join(","));
    if (selectedStatus !== "ALL") params.set("status", selectedStatus);
    if (selectedPlan !== "all") params.set("plan", selectedPlan);
    if (sortBy !== "default") params.set("sort", sortBy);
    if (currentPage > 1) params.set("page", String(currentPage));

    const queryStr = params.toString();
    const targetUrl = queryStr ? `/problems?${queryStr}` : "/problems";
    window.history.replaceState(null, "", targetUrl);
  }, [search, selectedDifficulty, selectedTags, selectedStatus, selectedPlan, sortBy, currentPage]);

  const fetchProblems = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/problems");
      if (!res.ok) throw new Error("Failed to fetch problem repository");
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

  // Available tags extracted dynamically
  const availableTags = useMemo(() => {
    const tagSet = new Set<string>();
    for (const p of problems) {
      if (p.tags && Array.isArray(p.tags)) {
        p.tags.forEach((t) => tagSet.add(t));
      } else if (p.category) {
        p.category.split(/[,&]/).forEach((t) => tagSet.add(t.trim()));
      }
    }
    return Array.from(tagSet).filter(Boolean).sort();
  }, [problems]);

  // Filter and Sort logic
  const filteredProblems = useMemo(() => {
    return problems.filter((prob) => {
      // 1. Search filter
      const matchesSearch =
        !search.trim() ||
        prob.title.toLowerCase().includes(search.toLowerCase()) ||
        prob.category.toLowerCase().includes(search.toLowerCase()) ||
        prob.slug.toLowerCase().includes(search.toLowerCase());

      // 2. Difficulty filter
      const matchesDiff =
        selectedDifficulty === "ALL" ||
        prob.difficulty.toUpperCase() === selectedDifficulty.toUpperCase();

      // 3. Tags multi-select filter (AND logic: problem must have all selected tags)
      const probTags = prob.tags || prob.category.split(/[,&]/).map((s) => s.trim());
      const matchesTags =
        selectedTags.length === 0 ||
        selectedTags.every((t) => probTags.some((pt) => pt.toLowerCase() === t.toLowerCase()));

      // 4. Status filter
      const pStatus = prob.status || (prob.solved ? "SOLVED" : "UNSOLVED");
      const matchesStatus =
        selectedStatus === "ALL" ||
        (selectedStatus === "BOOKMARKED" && bookmarks.has(prob.slug)) ||
        pStatus === selectedStatus;

      // 5. Study Plan filter
      let matchesPlan = true;
      if (selectedPlan !== "all") {
        const plan = STUDY_PLANS.find((sp) => sp.id === selectedPlan);
        if (plan?.slugs) {
          matchesPlan = plan.slugs.includes(prob.slug);
        }
      }

      return matchesSearch && matchesDiff && matchesTags && matchesStatus && matchesPlan;
    });
  }, [problems, search, selectedDifficulty, selectedTags, selectedStatus, selectedPlan, bookmarks]);

  // Sort logic
  const sortedProblems = useMemo(() => {
    const list = [...filteredProblems];
    if (sortBy === "acc-desc") {
      list.sort((a, b) => (b.acceptanceRate || 0) - (a.acceptanceRate || 0));
    } else if (sortBy === "acc-asc") {
      list.sort((a, b) => (a.acceptanceRate || 0) - (b.acceptanceRate || 0));
    } else if (sortBy === "title-asc") {
      list.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === "diff") {
      const order: Record<string, number> = { EASY: 1, MEDIUM: 2, HARD: 3 };
      list.sort((a, b) => (order[a.difficulty.toUpperCase()] || 0) - (order[b.difficulty.toUpperCase()] || 0));
    }
    return list;
  }, [filteredProblems, sortBy]);

  // Pagination calculation
  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(sortedProblems.length / pageSize));
  const paginatedProblems = sortedProblems.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Random problem picker
  const pickRandomProblem = () => {
    const pool = filteredProblems.length > 0 ? filteredProblems : problems;
    if (pool.length === 0) return;
    const random = pool[Math.floor(Math.random() * pool.length)];
    router.push(`/problems/${random.slug}`);
  };

  const resetAllFilters = () => {
    setSearch("");
    setSelectedDifficulty("ALL");
    setSelectedTags([]);
    setSelectedStatus("ALL");
    setSelectedPlan("all");
    setSortBy("default");
    setCurrentPage(1);
  };

  // Progress metrics
  const totalCount = problems.length || 10;
  const easyTotal = problems.filter((p) => p.difficulty.toUpperCase() === "EASY").length || 3;
  const medTotal = problems.filter((p) => p.difficulty.toUpperCase() === "MEDIUM").length || 5;
  const hardTotal = problems.filter((p) => p.difficulty.toUpperCase() === "HARD").length || 2;

  const solvedEasy = problems.filter((p) => p.difficulty.toUpperCase() === "EASY" && p.solved).length;
  const solvedMed = problems.filter((p) => p.difficulty.toUpperCase() === "MEDIUM" && p.solved).length;
  const solvedHard = problems.filter((p) => p.difficulty.toUpperCase() === "HARD" && p.solved).length;
  const totalSolved = solvedEasy + solvedMed + solvedHard;

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 select-none font-sans overflow-x-hidden">
      {/* 
        1. Top Hero Section: Daily Problem & Solve Progress Rings
      */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Daily Problem Card (8 cols) */}
        <div className="lg:col-span-8 bg-[#12161F] border border-[#1E2638] rounded-xl p-5 sm:p-6 flex flex-col justify-between shadow-sm relative overflow-hidden">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-cyan-950/60 text-cyan-400 border border-cyan-800/40">
                <Target className="w-3.5 h-3.5" />
                Problem of the Day
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-mono text-amber-400 bg-amber-950/60 border border-amber-800/40">
                <Flame className="w-3.5 h-3.5" />
                +50 XP & +1 Day Streak
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight pt-1">
              Substring Window Unique Range
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-xl leading-relaxed">
              Find the length of the longest contiguous substring without duplicate characters using an optimized sliding window with last-seen index mapping.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-mono">
              <Badge variant="medium" size="sm">Medium</Badge>
              <span className="text-slate-400">• Acceptance: 41.2%</span>
              <span className="text-slate-400">• Tags: Sliding Window, Hash Table</span>
            </div>
          </div>

          <div className="pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#1E2638] mt-4">
            <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
              <span>Time limit: 2000ms</span>
              <span>Memory limit: 128MB</span>
            </div>

            <Link
              href="/problems/longest-substring-without-repeating-characters"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs transition-colors shrink-0 shadow-sm"
            >
              <span>Solve Daily Challenge</span>
              <ArrowRight className="w-4 h-4 ml-0.5" />
            </Link>
          </div>
        </div>

        {/* Progress Summary & Mini Calendar (4 cols) */}
        <div className="lg:col-span-4 bg-[#12161F] border border-[#1E2638] rounded-xl p-5 flex flex-col justify-between shadow-sm space-y-4">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-white mb-2">
              <span>Your Solve Progress</span>
              <span className="font-mono text-cyan-400">{totalSolved} / {totalCount} Solved</span>
            </div>

            {/* Segmented Progress Bar */}
            <div className="w-full h-2.5 bg-[#0E131F] rounded-full overflow-hidden flex border border-[#1E2638]">
              <div
                style={{ width: `${(solvedEasy / totalCount) * 100}%` }}
                className="bg-emerald-500 h-full"
                title={`Easy: ${solvedEasy}/${easyTotal}`}
              />
              <div
                style={{ width: `${(solvedMed / totalCount) * 100}%` }}
                className="bg-amber-500 h-full"
                title={`Medium: ${solvedMed}/${medTotal}`}
              />
              <div
                style={{ width: `${(solvedHard / totalCount) * 100}%` }}
                className="bg-rose-500 h-full"
                title={`Hard: ${solvedHard}/${hardTotal}`}
              />
            </div>

            {/* Breakdown stats */}
            <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono mt-3">
              <div className="bg-[#0E131F] p-2 rounded-lg border border-[#1E2638]">
                <span className="text-emerald-400 font-semibold block">{solvedEasy} / {easyTotal}</span>
                <span className="text-[10px] text-slate-500">Easy</span>
              </div>
              <div className="bg-[#0E131F] p-2 rounded-lg border border-[#1E2638]">
                <span className="text-amber-400 font-semibold block">{solvedMed} / {medTotal}</span>
                <span className="text-[10px] text-slate-500">Medium</span>
              </div>
              <div className="bg-[#0E131F] p-2 rounded-lg border border-[#1E2638]">
                <span className="text-rose-400 font-semibold block">{solvedHard} / {hardTotal}</span>
                <span className="text-[10px] text-slate-500">Hard</span>
              </div>
            </div>
          </div>

          {/* Mini Calendar Streak Grid */}
          <div className="border-t border-[#1E2638] pt-3">
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2">
              <div className="flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-white font-medium">5 Day Streak</span>
              </div>
              <span className="text-[10px] font-mono text-slate-500">1 Freeze Available</span>
            </div>

            {/* Past 28 Days Simulation */}
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: 28 }).map((_, i) => {
                const isActive = i >= 23; // Last 5 days active
                return (
                  <div
                    key={i}
                    title={isActive ? "Solved problem on this day" : "No solves"}
                    className={`h-2.5 rounded-sm ${
                      isActive ? "bg-amber-400" : "bg-[#181C26] border border-[#1E2638]"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 
        2. Study Plans Carousel 
      */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">
          Featured Study Plans
        </span>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {STUDY_PLANS.map((plan) => {
            const isSelected = selectedPlan === plan.id;
            return (
              <button
                key={plan.id}
                type="button"
                onClick={() => {
                  setSelectedPlan(plan.id);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 shrink-0 ${
                  isSelected
                    ? "bg-cyan-600 text-white font-semibold shadow-sm"
                    : "bg-[#12161F] text-slate-400 hover:text-white border border-[#1E2638] hover:border-slate-600"
                }`}
              >
                <span>{plan.title}</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
                    isSelected ? "bg-cyan-800 text-cyan-200" : "bg-[#181C26] text-slate-500"
                  }`}
                >
                  {plan.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 
        3. Filter & Search Controls Bar 
      */}
      <div className="bg-[#12161F] border border-[#1E2638] rounded-xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search problems by name, category, or slug..."
              className="w-full pl-9 pr-4 py-2 rounded-lg bg-[#0A0D12] border border-[#1E2638] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-colors"
              aria-label="Search problems"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-2.5 text-slate-500 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Difficulty Segment Buttons */}
          <div className="flex items-center gap-1 bg-[#0A0D12] p-1 rounded-lg border border-[#1E2638] text-xs">
            {["ALL", "EASY", "MEDIUM", "HARD"].map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => {
                  setSelectedDifficulty(diff);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-md font-mono text-[11px] font-semibold transition-colors ${
                  selectedDifficulty === diff
                    ? "bg-cyan-600 text-white shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {diff}
              </button>
            ))}
          </div>

          {/* Status Dropdown */}
          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3 py-2 rounded-lg bg-[#0A0D12] border border-[#1E2638] text-xs text-slate-300 font-medium focus:outline-none focus:border-cyan-400"
            aria-label="Filter by status"
          >
            <option value="ALL">Status: All</option>
            <option value="SOLVED">Solved</option>
            <option value="ATTEMPTED">Attempted</option>
            <option value="UNSOLVED">Unsolved</option>
            <option value="BOOKMARKED">Bookmarked (★)</option>
          </select>

          {/* Sort Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#0A0D12] border border-[#1E2638] text-xs text-slate-300 font-medium focus:outline-none focus:border-cyan-400"
            aria-label="Sort problems"
          >
            <option value="default">Sort: Default</option>
            <option value="acc-desc">Acceptance: High to Low</option>
            <option value="acc-asc">Acceptance: Low to High</option>
            <option value="title-asc">Title: A - Z</option>
            <option value="diff">Difficulty: Easy first</option>
          </select>

          {/* Pick Random Button */}
          <button
            type="button"
            onClick={pickRandomProblem}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#181C26] hover:bg-[#222736] border border-[#2B3547] text-xs font-medium text-white transition-colors shrink-0"
            title="Pick a random problem"
          >
            <Shuffle className="w-3.5 h-3.5 text-cyan-400" />
            <span>Pick Random</span>
          </button>
        </div>

        {/* Multi-Select Tag Filter Pills */}
        {availableTags.length > 0 && (
          <div className="pt-2 border-t border-[#1E2638] flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-slate-500 font-mono mr-1">Tags:</span>
            {availableTags.map((tag) => {
              const isTagSelected = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setSelectedTags((prev) =>
                      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
                    );
                    setCurrentPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition-colors ${
                    isTagSelected
                      ? "bg-cyan-600 text-white font-semibold shadow-sm"
                      : "bg-[#0A0D12] text-slate-400 hover:text-white border border-[#1E2638]"
                  }`}
                >
                  {tag}
                </button>
              );
            })}

            {selectedTags.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedTags([])}
                className="text-[11px] text-cyan-400 hover:underline ml-2"
              >
                Clear tags ({selectedTags.length})
              </button>
            )}
          </div>
        )}
      </div>

      {/* 
        4. Main Problems Table 
      */}
      {loading ? (
        <LoadingState variant="table" count={5} label="Loading problem repository..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchProblems} />
      ) : paginatedProblems.length === 0 ? (
        <EmptyState
          icon={Code2}
          title="No problems found matching criteria"
          description="Try relaxing your filters, clearing your search query, or selecting another topic."
          action={{
            label: "Reset All Filters",
            onClick: resetAllFilters,
          }}
        />
      ) : (
        <div className="bg-[#12161F] border border-[#1E2638] rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0E131F] border-b border-[#1E2638] text-slate-400 font-mono text-[11px] uppercase tracking-wider">
                <tr>
                  <th scope="col" className="py-3 px-4 w-12 text-center">Status</th>
                  <th scope="col" className="py-3 px-4">Title</th>
                  <th scope="col" className="py-3 px-4 w-32">Difficulty</th>
                  <th scope="col" className="py-3 px-4 w-44">Tags</th>
                  <th scope="col" className="py-3 px-4 w-28 text-right">Acceptance</th>
                  <th scope="col" className="py-3 px-4 w-36 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E2638]">
                {paginatedProblems.map((prob) => {
                  const isSolved = prob.solved || prob.status === "SOLVED";
                  const isAttempted = !isSolved && prob.status === "ATTEMPTED";
                  const isStarred = bookmarks.has(prob.slug);

                  const diffVariant =
                    prob.difficulty.toUpperCase() === "HARD"
                      ? "hard"
                      : prob.difficulty.toUpperCase() === "MEDIUM"
                      ? "medium"
                      : "easy";

                  const tags = prob.tags || prob.category.split(/[,&]/).map((s) => s.trim());

                  return (
                    <tr
                      key={prob.id || prob.slug}
                      className="hover:bg-[#181C26]/70 transition-colors group"
                    >
                      {/* Status Icon */}
                      <td className="py-3.5 px-4 text-center">
                        {isSolved ? (
                          <CheckCircle2
                            className="w-4 h-4 text-emerald-400 mx-auto"
                            aria-label="Solved"
                          />
                        ) : isAttempted ? (
                          <span
                            className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block mx-auto"
                            aria-label="Attempted"
                            title="Attempted"
                          />
                        ) : (
                          <Circle
                            className="w-3 h-3 text-slate-600 mx-auto"
                            aria-label="Unsolved"
                          />
                        )}
                      </td>

                      {/* Problem Title & Slug */}
                      <td className="py-3.5 px-4 font-medium text-white">
                        <Link
                          href={`/problems/${prob.slug}`}
                          className="hover:text-cyan-400 transition-colors focus-visible:underline text-sm font-semibold"
                        >
                          {prob.title}
                        </Link>
                      </td>

                      {/* Difficulty Badge */}
                      <td className="py-3.5 px-4">
                        <Badge variant={diffVariant} size="sm">
                          {prob.difficulty}
                        </Badge>
                      </td>

                      {/* Tags Badges */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap items-center gap-1">
                          {tags.slice(0, 2).map((t) => (
                            <span
                              key={t}
                              className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[#0E131F] text-slate-400 border border-[#1E2638]"
                            >
                              {t}
                            </span>
                          ))}
                          {tags.length > 2 && (
                            <span className="text-[10px] font-mono text-slate-500">
                              +{tags.length - 2}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Acceptance Rate */}
                      <td className="py-3.5 px-4 text-right font-mono text-slate-400 tabular-nums">
                        {prob.acceptanceRate ? `${prob.acceptanceRate}%` : "50.0%"}
                      </td>

                      {/* Actions: Bookmark & Duel Friend */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Bookmark Action */}
                          <button
                            type="button"
                            onClick={() => toggleBookmark(prob.slug)}
                            className={`p-1.5 rounded-md transition-colors ${
                              isStarred
                                ? "text-amber-400 hover:text-amber-300"
                                : "text-slate-500 hover:text-slate-300"
                            }`}
                            title={isStarred ? "Remove bookmark" : "Bookmark problem"}
                            aria-label={isStarred ? "Remove bookmark" : "Bookmark problem"}
                          >
                            {isStarred ? (
                              <BookmarkCheck className="w-4 h-4 fill-amber-400/20" />
                            ) : (
                              <Bookmark className="w-4 h-4" />
                            )}
                          </button>

                          {/* Challenge Friend to Duel */}
                          <button
                            type="button"
                            onClick={() => copyDuelLink(prob.slug)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#181C26] hover:bg-fuchsia-950/60 border border-[#1E2638] hover:border-fuchsia-700/50 text-[11px] font-medium text-slate-300 hover:text-fuchsia-300 transition-colors"
                            title="Challenge a friend to a 1v1 duel on this problem"
                          >
                            <Swords className="w-3.5 h-3.5 text-fuchsia-400" />
                            <span>{copiedDuelSlug === prob.slug ? "Copied!" : "Duel"}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-[#1E2638] bg-[#0E131F] text-xs font-mono text-slate-400">
            <div>
              Showing <span className="font-semibold text-white">{(currentPage - 1) * pageSize + 1}</span> to{" "}
              <span className="font-semibold text-white">
                {Math.min(currentPage * pageSize, sortedProblems.length)}
              </span>{" "}
              of <span className="font-semibold text-white">{sortedProblems.length}</span> problems
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
                className="p-1.5 rounded-md border border-[#1E2638] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#181C26] text-white transition-colors"
                aria-label="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <span className="px-2 py-1 text-white font-semibold">
                {currentPage} / {totalPages}
              </span>

              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage >= totalPages}
                className="p-1.5 rounded-md border border-[#1E2638] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#181C26] text-white transition-colors"
                aria-label="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProblemLibraryPage() {
  return (
    <Suspense fallback={<LoadingState variant="table" count={5} label="Loading problems..." />}>
      <ProblemLibraryContent />
    </Suspense>
  );
}
