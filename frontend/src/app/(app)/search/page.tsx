"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  Code2,
  Users,
  Compass,
  Briefcase,
  Swords,
  Trophy,
  ArrowRight,
  RefreshCw,
  ExternalLink,
  Flame,
  Shield,
} from "lucide-react";

interface SearchResults {
  problems: Array<{
    id: string;
    title: string;
    slug: string;
    difficulty: string;
    category: string;
  }>;
  users: Array<{
    id: string;
    username: string;
    profile: { rating: number; currentRank: string } | null;
  }>;
  communities: Array<{
    id: string;
    name: string;
    slug: string;
    description: string | null;
    _count: { members: number };
  }>;
  challenges: Array<{
    id: string;
    title: string;
    slug: string;
    jobRole: string | null;
    minRatingRequired: number;
    company: { name: string };
  }>;
}

type TabCategory = "ALL" | "PROBLEMS" | "USERS" | "COMMUNITIES" | "CHALLENGES";

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get("q") || "";

  const [query, setQuery] = useState(initialQuery);
  const [activeTab, setActiveTab] = useState<TabCategory>("ALL");
  const [results, setResults] = useState<SearchResults | null>(null);
  const [loading, setLoading] = useState(false);

  const performSearch = async (searchQuery: string) => {
    if (!searchQuery.trim() || searchQuery.trim().length < 2) {
      setResults(null);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery.trim())}`);
      if (res.ok) {
        const data = await res.json();
        setResults(data);
      }
    } catch (err) {
      console.error("Search failed:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      performSearch(initialQuery);
    }
  }, [initialQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    performSearch(query);
  };

  const getDifficultyBadge = (diff: string) => {
    const d = diff.toUpperCase();
    if (d === "EASY") {
      return "bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30";
    }
    if (d === "MEDIUM") {
      return "bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30";
    }
    return "bg-[#F43F5E]/15 text-[#F43F5E] border-[#F43F5E]/30";
  };

  const problemCount = results?.problems?.length || 0;
  const userCount = results?.users?.length || 0;
  const communityCount = results?.communities?.length || 0;
  const challengeCount = results?.challenges?.length || 0;
  const totalCount = problemCount + userCount + communityCount + challengeCount;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20">
      {/* Header & Search Bar */}
      <div className="pb-4 border-b border-[#1E2430] space-y-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#EEF1F5] tracking-tight flex items-center gap-2.5">
            <Search className="w-6 h-6 text-[#00C8E5]" /> Omni Search & Discovery
          </h1>
          <p className="text-xs text-[#9EABC0] mt-1">
            Search across algorithmic problem statements, competitive developers, community guilds, and company challenges.
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} className="relative">
          <Search className="w-4 h-4 text-[#9EABC0] absolute left-3.5 top-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Two Sum, Dynamic Programming, @alex, or Silicon Valley Contests..."
            className="w-full pl-10 pr-24 py-2.5 rounded-xl bg-[#0A0D12] border border-[#232B3B] text-xs text-white placeholder-[#9EABC0]/50 focus:outline-none focus:border-[#00C8E5] transition-colors shadow-inner"
          />
          <button
            type="submit"
            className="absolute right-2 top-2 px-3 py-1 bg-[#00C8E5] hover:bg-[#00B4CE] text-[#0A0D12] font-bold text-xs rounded-lg transition-colors"
          >
            Search
          </button>
        </form>
      </div>

      {/* Category Tabs */}
      {results && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          {[
            { key: "ALL", label: "All Results", count: totalCount },
            { key: "PROBLEMS", label: "Problems", count: problemCount },
            { key: "USERS", label: "Developers", count: userCount },
            { key: "COMMUNITIES", label: "Communities", count: communityCount },
            { key: "CHALLENGES", label: "Contests", count: challengeCount },
          ].map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as TabCategory)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-[#00C8E5] text-[#0A0D12]"
                    : "bg-[#181C26] text-[#9EABC0] hover:text-white border border-[#2B3547]"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                    isActive ? "bg-[#0A0D12] text-[#00C8E5]" : "bg-[#252E3E] text-white"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="p-12 text-center space-y-3">
          <RefreshCw className="w-6 h-6 animate-spin text-[#00C8E5] mx-auto" />
          <div className="text-xs text-[#9EABC0]">Searching arena database...</div>
        </div>
      )}

      {/* Empty State before search */}
      {!loading && !results && (
        <div className="p-12 text-center space-y-3 bg-[#12161F] border border-[#1E2430] rounded-xl">
          <Search className="w-8 h-8 text-[#9EABC0] mx-auto opacity-50" />
          <div className="text-sm font-bold text-white">Explore the CodeQuest Arena</div>
          <div className="text-xs text-[#9EABC0] max-w-sm mx-auto">
            Type at least 2 characters to discover algorithmic problems, duel competitors, or inspect active recruitment hackathons.
          </div>
        </div>
      )}

      {/* Zero results */}
      {!loading && results && totalCount === 0 && (
        <div className="p-12 text-center space-y-2 bg-[#12161F] border border-[#1E2430] rounded-xl">
          <div className="text-sm font-bold text-white">No matches found for &quot;{query}&quot;</div>
          <div className="text-xs text-[#9EABC0] max-w-sm mx-auto">
            Try searching by tag (e.g. &quot;Arrays&quot;), competitor username (e.g. &quot;alex&quot;), or company role.
          </div>
        </div>
      )}

      {/* Results Rendering */}
      {!loading && results && totalCount > 0 && (
        <div className="space-y-6">
          {/* 1. Problems Section */}
          {(activeTab === "ALL" || activeTab === "PROBLEMS") && problemCount > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9EABC0]">
                <Code2 className="w-4 h-4 text-[#10B981]" />
                <span>Algorithmic Problems ({problemCount})</span>
              </div>
              <div className="bg-[#12161F] border border-[#1E2430] rounded-xl divide-y divide-[#1E2430] overflow-hidden">
                {results.problems.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 flex items-center justify-between gap-4 hover:bg-[#161C27] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/problems/${p.slug}`}
                          className="text-sm font-bold text-white hover:text-[#00C8E5] transition-colors truncate"
                        >
                          {p.title}
                        </Link>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getDifficultyBadge(
                            p.difficulty
                          )}`}
                        >
                          {p.difficulty}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#9EABC0] mt-1 font-mono">{p.category}</div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Link
                        href={`/problems/${p.slug}`}
                        className="px-3 py-1.5 bg-[#181C26] hover:bg-[#202636] border border-[#2B3547] text-xs font-semibold text-white rounded-lg transition-colors flex items-center gap-1"
                      >
                        <span>Solve Solo</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                      <Link
                        href={`/battle?problemSlug=${p.slug}`}
                        title="Challenge peer on this problem"
                        className="p-1.5 bg-[#181C26] hover:bg-[#C084FC]/20 border border-[#2B3547] text-[#9EABC0] hover:text-[#C084FC] rounded-lg transition-colors"
                      >
                        <Swords className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. Developers Section */}
          {(activeTab === "ALL" || activeTab === "USERS") && userCount > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9EABC0]">
                <Users className="w-4 h-4 text-[#00C8E5]" />
                <span>Competitors & Developers ({userCount})</span>
              </div>
              <div className="bg-[#12161F] border border-[#1E2430] rounded-xl divide-y divide-[#1E2430] overflow-hidden">
                {results.users.map((u) => (
                  <div
                    key={u.id}
                    className="p-4 flex items-center justify-between gap-4 hover:bg-[#161C27] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-[#1E2430] border border-[#2B3547] flex items-center justify-center font-bold text-xs text-white">
                        {u.username.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={`/u/${u.username}`}
                          className="text-sm font-bold text-white hover:text-[#00C8E5] transition-colors truncate block"
                        >
                          @{u.username}
                        </Link>
                        <div className="text-[11px] text-[#9EABC0] font-mono mt-0.5">
                          {u.profile?.currentRank || "BRONZE"} • {u.profile?.rating || 1000} Elo
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Link
                        href={`/u/${u.username}`}
                        className="px-2.5 py-1 text-xs rounded-lg bg-[#181C26] hover:bg-[#202636] border border-[#2B3547] text-[#EEF1F5] font-semibold transition-colors"
                      >
                        Resume
                      </Link>
                      <Link
                        href={`/battle?target=${u.username}`}
                        className="px-3 py-1 text-xs rounded-lg bg-[#00C8E5] text-[#0A0D12] font-bold hover:bg-[#00B4CE] transition-colors flex items-center gap-1"
                      >
                        <Swords className="w-3 h-3" />
                        <span>Duel</span>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. Communities Section */}
          {(activeTab === "ALL" || activeTab === "COMMUNITIES") && communityCount > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9EABC0]">
                <Compass className="w-4 h-4 text-[#F59E0B]" />
                <span>Community Guilds ({communityCount})</span>
              </div>
              <div className="bg-[#12161F] border border-[#1E2430] rounded-xl divide-y divide-[#1E2430] overflow-hidden">
                {results.communities.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 flex items-center justify-between gap-4 hover:bg-[#161C27] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white truncate">{c.name}</div>
                      <p className="text-xs text-[#9EABC0] mt-0.5 line-clamp-1">{c.description}</p>
                      <div className="text-[10px] text-[#9EABC0]/60 mt-1 font-mono">
                        {c._count.members} Members
                      </div>
                    </div>

                    <Link
                      href={`/communities?guild=${c.slug}`}
                      className="px-3 py-1.5 bg-[#181C26] hover:bg-[#202636] border border-[#2B3547] text-xs font-semibold text-white rounded-lg transition-colors flex items-center gap-1 shrink-0"
                    >
                      <span>Join Guild</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. Company Challenges Section */}
          {(activeTab === "ALL" || activeTab === "CHALLENGES") && challengeCount > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9EABC0]">
                <Briefcase className="w-4 h-4 text-[#C084FC]" />
                <span>Company Hiring Hackathons ({challengeCount})</span>
              </div>
              <div className="bg-[#12161F] border border-[#1E2430] rounded-xl divide-y divide-[#1E2430] overflow-hidden">
                {results.challenges.map((ch) => (
                  <div
                    key={ch.id}
                    className="p-4 flex items-center justify-between gap-4 hover:bg-[#161C27] transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white truncate">{ch.title}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#C084FC]/10 text-[#C084FC] border border-[#C084FC]/30">
                          {ch.company.name}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#9EABC0] mt-1 font-mono">
                        Target Role: {ch.jobRole || "Software Engineer"} • Rating Gate: {ch.minRatingRequired}+ Elo
                      </div>
                    </div>

                    <Link
                      href={`/opportunities/contest/${ch.id}`}
                      className="px-3 py-1.5 bg-[#00C8E5] text-[#0A0D12] font-bold text-xs rounded-lg hover:bg-[#00B4CE] transition-colors shrink-0 flex items-center gap-1"
                    >
                      <span>Register</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center space-y-3">
          <RefreshCw className="w-6 h-6 animate-spin text-[#00C8E5] mx-auto" />
          <div className="text-xs text-[#9EABC0]">Initializing search workspace...</div>
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
