"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  Compass,
  Plus,
  KeyRound,
  Search,
  Sparkles,
  Shield,
  Loader2,
  X,
  AlertCircle,
  Hash,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { CommunityCard, CommunityBrowseItem } from "@/components/communities/browse/CommunityCard";
import { ALLOWED_COMMUNITY_ICONS } from "@/components/communities/CommunityIcon";

export default function CommunitiesBrowsePage() {
  const router = useRouter();
  const { data: session } = useSession();

  const [activeTab, setActiveTab] = useState<"joined" | "discover">("joined");
  const [search, setSearch] = useState("");
  const [communities, setCommunities] = useState<CommunityBrowseItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: "",
    slug: "",
    description: "",
    icon: "terminal",
  });
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const [joinCode, setJoinCode] = useState("");
  const [joinLoading, setJoinLoading] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  // Fetch communities from backend API
  const fetchCommunities = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await fetch("/api/communities");
      if (!res.ok) {
        throw new Error("Failed to load communities");
      }
      const data: CommunityBrowseItem[] = await res.json();
      setCommunities(data);
    } catch (err: any) {
      console.error("Error loading communities:", err);
      setError(err.message || "Failed to load communities");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCommunities();
  }, [fetchCommunities]);

  // Filter lists based on tab and search
  const joinedCommunities = communities.filter((c) => c.isJoined || Boolean(c.userRole));
  const discoverCommunities = communities.filter((c) => !c.isJoined && !c.userRole);

  const currentList = activeTab === "joined" ? joinedCommunities : discoverCommunities;
  const filteredList = currentList.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.description || "").toLowerCase().includes(search.toLowerCase())
  );

  const handleJoinCommunity = async (slug: string) => {
    try {
      setJoinLoading(true);
      const res = await fetch(`/api/communities/${slug}/join`, {
        method: "POST",
      });
      if (res.ok) {
        await fetchCommunities();
        const found = communities.find((c) => c.slug === slug);
        const firstText = found?.channels?.find((ch: any) => ch.type === "TEXT") || found?.channels?.[0];
        const channelId = firstText?.id || "general";
        router.push(`/communities/${slug}/${channelId}`);
      } else {
        const data = await res.json();
        alert(data.error || "Failed to join community");
      }
    } catch (err) {
      console.error("Failed to join:", err);
    } finally {
      setJoinLoading(false);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.name.trim() || !createForm.slug.trim()) return;

    try {
      setCreateLoading(true);
      setCreateError(null);

      const res = await fetch("/api/communities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: createForm.name.trim(),
          slug: createForm.slug.trim().toLowerCase(),
          description: createForm.description.trim(),
          icon: createForm.icon,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create community");
      }

      const created = await res.json();
      setShowCreateModal(false);
      setCreateForm({ name: "", slug: "", description: "", icon: "terminal" });

      await fetchCommunities();

      const firstText = created.channels?.find((ch: any) => ch.type === "TEXT") || created.channels?.[0];
      const channelId = firstText?.id || "general";
      router.push(`/communities/${created.slug}/${channelId}`);
    } catch (err: any) {
      setCreateError(err.message || "Failed to create community");
    } finally {
      setCreateLoading(false);
    }
  };

  const handleJoinByCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) return;

    try {
      setJoinLoading(true);
      setJoinError(null);

      const targetSlug = joinCode.trim().toLowerCase().replace(/^#/, "");
      const res = await fetch(`/api/communities/${targetSlug}/join`, {
        method: "POST",
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Community not found or invite expired");
      }

      setShowJoinModal(false);
      setJoinCode("");
      await fetchCommunities();

      const target = communities.find((c) => c.slug === targetSlug);
      const firstText = target?.channels?.find((ch: any) => ch.type === "TEXT") || target?.channels?.[0];
      const channelId = firstText?.id || "general";
      router.push(`/communities/${targetSlug}/${channelId}`);
    } catch (err: any) {
      setJoinError(err.message || "Failed to join community");
    } finally {
      setJoinLoading(false);
    }
  };

  return (
    <div className="flex-1 bg-[#0A0D14] flex flex-col min-h-screen text-slate-100">
      {/* Top Banner / Hero */}
      <div className="border-b border-[#1E2638] bg-[#0E131F]/90 px-6 py-8">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-cyan-950/70 text-cyan-400 border border-cyan-800/40">
                CodeQuest Hub
              </span>
              <span className="text-xs text-slate-400">Social Practice & Duels</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
              Communities
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-xl">
              Solve problems together, join real-time voice study rooms, share verified code solutions, and challenge peers to 1v1 duels.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowJoinModal(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#141A26] hover:bg-[#1C2433] border border-[#1E2638] text-xs font-medium text-slate-200 hover:text-white transition-colors"
            >
              <KeyRound className="h-4 w-4 text-slate-400" />
              <span>Join with code</span>
            </button>

            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-semibold text-white shadow-sm transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Create community</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-6xl mx-auto w-full px-6 py-6 flex-1 flex flex-col">
        {/* Navigation Tabs and Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#1E2638]">
          <div className="flex items-center gap-1 bg-[#121722] p-1 rounded-lg border border-[#1E2638]">
            <button
              type="button"
              onClick={() => setActiveTab("joined")}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                activeTab === "joined"
                  ? "bg-cyan-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>Your communities</span>
              <span
                className={`font-mono text-[11px] px-1.5 py-0.2 rounded-full ${
                  activeTab === "joined"
                    ? "bg-cyan-700 text-white"
                    : "bg-[#1E2638] text-slate-400"
                }`}
              >
                {joinedCommunities.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("discover")}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                activeTab === "discover"
                  ? "bg-cyan-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Discover</span>
              <span
                className={`font-mono text-[11px] px-1.5 py-0.2 rounded-full ${
                  activeTab === "discover"
                    ? "bg-cyan-700 text-white"
                    : "bg-[#1E2638] text-slate-400"
                }`}
              >
                {discoverCommunities.length}
              </span>
            </button>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter communities..."
              className="w-full bg-[#121722] border border-[#1E2638] rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/60"
            />
          </div>
        </div>

        {/* Content Grids */}
        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-cyan-400 mb-3" />
            <p className="text-xs font-medium text-slate-400">Loading communities...</p>
          </div>
        ) : error ? (
          <div className="flex-1 flex flex-col items-center justify-center py-16 text-center">
            <AlertCircle className="h-8 w-8 text-rose-400 mb-2" />
            <p className="text-sm font-semibold text-slate-200">{error}</p>
            <button
              type="button"
              onClick={fetchCommunities}
              className="mt-3 px-3.5 py-1.5 rounded bg-cyan-600 hover:bg-cyan-500 text-xs font-medium text-white"
            >
              Try again
            </button>
          </div>
        ) : filteredList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-6">
            {filteredList.map((comm) => (
              <CommunityCard
                key={comm.id}
                community={comm}
                onJoin={handleJoinCommunity}
                joining={joinLoading}
              />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="flex-1 flex flex-col items-center justify-center py-16 text-center">
            <div className="w-14 h-14 rounded-full bg-[#121722] border border-[#1E2638] flex items-center justify-center mb-4">
              <Users className="h-7 w-7 text-slate-500" />
            </div>
            <h3 className="text-base font-semibold text-white">
              {activeTab === "joined" ? "No joined communities yet" : "No communities found"}
            </h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">
              {activeTab === "joined"
                ? "Join the official CodeQuest community to discuss problems, meet other engineers, and participate in contests."
                : "Try adjusting your search query or create a new community."}
            </p>

            {activeTab === "joined" && (
              <div className="mt-5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab("discover")}
                  className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-semibold text-white transition-colors"
                >
                  Discover communities
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(true)}
                  className="px-4 py-2 rounded-lg bg-[#141A26] border border-[#1E2638] hover:bg-[#1E2638] text-xs font-medium text-slate-200 transition-colors"
                >
                  Create community
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal: Create Community */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0E131F] border border-[#1E2638] rounded-xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setShowCreateModal(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-lg font-bold text-white mb-1">Create a community</h2>
            <p className="text-xs text-slate-400 mb-4">
              Communities bring coders together with text channels, voice study rooms, and leaderboards.
            </p>

            {createError && (
              <div className="mb-4 p-2.5 rounded bg-rose-950/50 border border-rose-800 text-xs text-rose-300">
                {createError}
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Community name
                </label>
                <input
                  type="text"
                  required
                  value={createForm.name}
                  onChange={(e) => {
                    const name = e.target.value;
                    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
                    setCreateForm((prev) => ({ ...prev, name, slug }));
                  }}
                  placeholder="e.g. Distributed Systems Lab"
                  className="w-full bg-[#121722] border border-[#1E2638] rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Community URL slug
                </label>
                <div className="flex items-center rounded-lg bg-[#121722] border border-[#1E2638] overflow-hidden text-xs">
                  <span className="px-3 text-slate-500 font-mono">codequest.com/</span>
                  <input
                    type="text"
                    required
                    value={createForm.slug}
                    onChange={(e) =>
                      setCreateForm((prev) => ({
                        ...prev,
                        slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                      }))
                    }
                    placeholder="distributed-systems"
                    className="flex-1 bg-transparent py-2 pr-3 text-cyan-400 font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={createForm.description}
                  onChange={(e) =>
                    setCreateForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="What is this community about?"
                  className="w-full bg-[#121722] border border-[#1E2638] rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Icon
                </label>
                <div className="flex flex-wrap gap-2">
                  {ALLOWED_COMMUNITY_ICONS.map((iconKey: string) => (
                    <button
                      key={iconKey}
                      type="button"
                      onClick={() => setCreateForm((prev) => ({ ...prev, icon: iconKey }))}
                      className={`px-2.5 py-1.5 rounded text-xs font-mono transition-colors ${
                        createForm.icon === iconKey
                          ? "bg-cyan-600 text-white font-semibold"
                          : "bg-[#141A26] border border-[#1E2638] text-slate-300 hover:border-slate-500"
                      }`}
                    >
                      {iconKey}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-3.5 py-1.5 rounded-lg bg-[#141A26] text-xs font-medium text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createLoading}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-semibold text-white disabled:opacity-50"
                >
                  {createLoading && <Loader2 className="h-3 w-3 animate-spin" />}
                  <span>Create community</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Join With Code */}
      {showJoinModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0E131F] border border-[#1E2638] rounded-xl max-w-sm w-full p-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setShowJoinModal(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-lg font-bold text-white mb-1">Join with invite code</h2>
            <p className="text-xs text-slate-400 mb-4">
              Enter a community slug or invite code to join directly.
            </p>

            {joinError && (
              <div className="mb-4 p-2.5 rounded bg-rose-950/50 border border-rose-800 text-xs text-rose-300">
                {joinError}
              </div>
            )}

            <form onSubmit={handleJoinByCode} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Invite code or slug
                </label>
                <input
                  type="text"
                  required
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  placeholder="e.g. algorithms-club"
                  className="w-full bg-[#121722] border border-[#1E2638] rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowJoinModal(false)}
                  className="px-3.5 py-1.5 rounded-lg bg-[#141A26] text-xs font-medium text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={joinLoading}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-semibold text-white disabled:opacity-50"
                >
                  {joinLoading && <Loader2 className="h-3 w-3 animate-spin" />}
                  <span>Join</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
