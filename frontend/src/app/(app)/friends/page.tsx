"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Users,
  UserPlus,
  Clock,
  Check,
  X,
  Swords,
  MessageSquare,
  Volume2,
  Trash2,
  Shield,
  Search,
  Sparkles,
  AlertCircle,
  Flame,
  Award,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { getSocket } from "@/lib/socket";

interface Friend {
  friendshipId: string;
  id: string;
  username: string;
  image?: string | null;
  currentRank: string;
  rating: number;
  xp: number;
  since: string;
  isOnline?: boolean;
}

interface PendingRequest {
  friendshipId: string;
  user: {
    id: string;
    username: string;
    image?: string | null;
    profile?: {
      currentRank?: string;
      rating?: number;
    };
  };
  createdAt: string;
}

export default function FriendsPage() {
  const { data: session } = useSession();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"ALL" | "PENDING" | "ADD">("ALL");
  const [friends, setFriends] = useState<Friend[]>([]);
  const [pendingReceived, setPendingReceived] = useState<PendingRequest[]>([]);
  const [pendingSent, setPendingSent] = useState<PendingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Add friend state
  const [addUsername, setAddUsername] = useState("");
  const [addStatus, setAddStatus] = useState<{ type: "idle" | "success" | "error"; message?: string }>({
    type: "idle",
  });

  // Online users set from Socket
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());

  // Fetch friends list
  const fetchFriends = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/friends");
      if (res.ok) {
        const data = await res.json();
        setFriends(data.friends || []);
        setPendingReceived(data.pendingReceived || []);
        setPendingSent(data.pendingSent || []);
      }
    } catch (err) {
      console.error("Error fetching friends:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFriends();
  }, [fetchFriends]);

  // Presence tracking via Socket
  useEffect(() => {
    const socket = getSocket();

    const handlePresence = (data: { userId: string; online: boolean }) => {
      setOnlineUsers((prev) => {
        const next = new Set(prev);
        if (data.online) next.add(data.userId);
        else next.delete(data.userId);
        return next;
      });
    };

    socket.on("presence:update", handlePresence);
    return () => {
      socket.off("presence:update", handlePresence);
    };
  }, []);

  // Send request
  const handleSendRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addUsername.trim()) return;

    setAddStatus({ type: "idle" });
    try {
      const res = await fetch("/api/friends", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "REQUEST",
          targetUsername: addUsername.trim(),
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setAddStatus({ type: "success", message: `Friend request sent to @${addUsername.trim()}!` });
        setAddUsername("");
        fetchFriends();
      } else {
        setAddStatus({ type: "error", message: data.error || "Failed to send request" });
      }
    } catch (err: any) {
      setAddStatus({ type: "error", message: err?.message || "Network error" });
    }
  };

  // Accept request
  const handleAccept = async (friendshipId: string) => {
    try {
      const res = await fetch("/api/friends", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "ACCEPT", friendshipId }),
      });
      if (res.ok) fetchFriends();
    } catch (err) {
      console.error("Accept error:", err);
    }
  };

  // Decline request
  const handleDecline = async (friendshipId: string) => {
    try {
      const res = await fetch("/api/friends", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "DECLINE", friendshipId }),
      });
      if (res.ok) fetchFriends();
    } catch (err) {
      console.error("Decline error:", err);
    }
  };

  // Remove friend
  const handleRemoveFriend = async (friendId: string) => {
    if (!confirm("Are you sure you want to remove this friend?")) return;
    try {
      const res = await fetch(`/api/friends?friendId=${friendId}`, {
        method: "DELETE",
      });
      if (res.ok) fetchFriends();
    } catch (err) {
      console.error("Remove friend error:", err);
    }
  };

  // Filtered friends
  const filteredFriends = friends.filter((f) =>
    f.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-surface-border">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <Users className="w-7 h-7 text-nexus-cyan" /> Developer Friends & Network
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Connect with competitive peers, initiate private 1v1 duels, and launch peer voice sessions.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 bg-surface-card p-1 rounded-xl border border-surface-border">
          <button
            onClick={() => setActiveTab("ALL")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === "ALL"
                ? "bg-nexus-purple text-white shadow-glow-purple"
                : "text-slate-400 hover:text-white"
            }`}
          >
            All Friends ({friends.length})
          </button>

          <button
            onClick={() => setActiveTab("PENDING")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all relative ${
              activeTab === "PENDING"
                ? "bg-nexus-purple text-white shadow-glow-purple"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Pending Requests
            {pendingReceived.length > 0 && (
              <span className="ml-1.5 px-1.5 py-0.2 rounded-full bg-rose-500 text-[10px] text-white">
                {pendingReceived.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("ADD")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === "ADD"
                ? "bg-nexus-cyan/20 text-nexus-cyan border border-nexus-cyan/30"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" /> Add Friend
          </button>
        </div>
      </div>

      {/* Tab: ALL FRIENDS */}
      {activeTab === "ALL" && (
        <div className="space-y-4">
          {/* Search bar */}
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search friends by username..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface-card border border-surface-border text-xs text-white placeholder-slate-500 focus:outline-none focus:border-nexus-purple"
            />
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="glass-card p-5 rounded-2xl border border-surface-border h-36 animate-pulse" />
              ))}
            </div>
          ) : filteredFriends.length === 0 ? (
            <div className="glass-card p-12 rounded-3xl border border-surface-border text-center space-y-3">
              <Users className="w-12 h-12 text-slate-600 mx-auto" />
              <h3 className="text-base font-bold text-white">No Friends Connected Yet</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Expand your network to battle in private arenas, join voice calls, and coordinate in communities.
              </p>
              <button
                onClick={() => setActiveTab("ADD")}
                className="px-4 py-2 rounded-xl bg-nexus-purple text-xs font-bold text-white shadow-glow-purple"
              >
                Add Your First Friend
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredFriends.map((f) => {
                const isOnline = onlineUsers.has(f.id);
                return (
                  <div
                    key={f.id}
                    className="glass-card p-5 rounded-2xl border border-surface-border space-y-4 hover:border-nexus-purple/40 transition-all bg-surface-card"
                  >
                    {/* Top Row: User Avatar & Info */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-nexus-purple to-nexus-blue flex items-center justify-center font-bold text-sm text-white shadow-glow-purple">
                            {f.username[0].toUpperCase()}
                          </div>
                          <span
                            className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-background ${
                              isOnline ? "bg-emerald-400" : "bg-slate-600"
                            }`}
                          />
                        </div>

                        <div>
                          <div className="text-sm font-extrabold text-white flex items-center gap-1.5">
                            <span>{f.username}</span>
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                            {f.currentRank} • {f.rating} ELO
                          </div>
                        </div>
                      </div>

                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                          isOnline
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                            : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        {isOnline ? "Online" : "Offline"}
                      </span>
                    </div>

                    {/* Action Buttons Row */}
                    <div className="grid grid-cols-3 gap-2 pt-1 border-t border-surface-border">
                      <Link
                        href={`/battle?room=BATTLE-${f.username.toUpperCase()}`}
                        className="py-2 rounded-xl bg-nexus-purple/10 hover:bg-nexus-purple/20 text-nexus-purpleGlow border border-nexus-purple/30 text-[11px] font-bold flex items-center justify-center gap-1 transition-all"
                      >
                        <Swords className="w-3.5 h-3.5" /> Duel
                      </Link>

                      <Link
                        href={`/communities`}
                        className="py-2 rounded-xl bg-nexus-cyan/10 hover:bg-nexus-cyan/20 text-nexus-cyan border border-nexus-cyan/30 text-[11px] font-bold flex items-center justify-center gap-1 transition-all"
                      >
                        <MessageSquare className="w-3.5 h-3.5" /> DM
                      </Link>

                      <button
                        onClick={() => handleRemoveFriend(f.id)}
                        title="Remove Friend"
                        className="py-2 rounded-xl bg-surface-card hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-surface-border hover:border-rose-500/30 text-[11px] font-bold flex items-center justify-center transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab: PENDING REQUESTS */}
      {activeTab === "PENDING" && (
        <div className="space-y-6">
          {/* Incoming */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">
              Received Requests ({pendingReceived.length})
            </h3>

            {pendingReceived.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No incoming friend requests at the moment.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {pendingReceived.map((req) => (
                  <div
                    key={req.friendshipId}
                    className="glass-card p-4 rounded-2xl border border-surface-border flex items-center justify-between bg-surface-card"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-nexus-purple to-indigo-600 flex items-center justify-center font-bold text-xs text-white">
                        {req.user.username[0].toUpperCase()}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">{req.user.username}</div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {req.user.profile?.currentRank || "BRONZE"} • {req.user.profile?.rating || 1200} ELO
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleAccept(req.friendshipId)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-1 shadow-glow-emerald transition-all"
                      >
                        <Check className="w-3.5 h-3.5" /> Accept
                      </button>
                      <button
                        onClick={() => handleDecline(req.friendshipId)}
                        className="px-3 py-1.5 rounded-xl bg-surface-card hover:bg-surface-hover text-slate-400 hover:text-rose-400 border border-surface-border font-bold text-xs"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Outgoing */}
          <div className="space-y-3 pt-4 border-t border-surface-border">
            <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">
              Sent Requests ({pendingSent.length})
            </h3>

            {pendingSent.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No pending sent requests.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {pendingSent.map((req) => (
                  <div
                    key={req.friendshipId}
                    className="glass-card p-4 rounded-2xl border border-surface-border flex items-center justify-between bg-surface-card"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center font-bold text-xs text-slate-300">
                        {req.user.username[0].toUpperCase()}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">{req.user.username}</div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          Pending confirmation • {new Date(req.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>

                    <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-mono">
                      Pending
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: ADD FRIEND */}
      {activeTab === "ADD" && (
        <div className="glass-card max-w-lg p-6 rounded-3xl border border-surface-border space-y-4 bg-surface-card">
          <div>
            <h3 className="text-base font-extrabold text-white flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-nexus-cyan" /> Add Friend by Username
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Enter the exact CodeQuest username of your peer to send a mutual friend connection request.
            </p>
          </div>

          <form onSubmit={handleSendRequest} className="space-y-4">
            <div>
              <label className="text-[11px] font-bold text-slate-300 uppercase font-mono">Username</label>
              <input
                type="text"
                required
                value={addUsername}
                onChange={(e) => setAddUsername(e.target.value)}
                placeholder="e.g. dev_master_99"
                className="w-full mt-1.5 px-4 py-2.5 rounded-xl bg-background border border-surface-border text-xs text-white focus:outline-none focus:border-nexus-purple"
              />
            </div>

            {addStatus.type === "success" && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" /> {addStatus.message}
              </div>
            )}

            {addStatus.type === "error" && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" /> {addStatus.message}
              </div>
            )}

            <button
              type="submit"
              disabled={!addUsername.trim()}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-nexus-purple to-nexus-blue text-xs font-bold text-white shadow-glow-purple disabled:opacity-40 hover:opacity-95 transition-all"
            >
              Send Friend Request
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
