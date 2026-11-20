"use client";

import React, { useState, useEffect, useRef, useCallback, use } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { getSocket } from "@/lib/socket";
import { useVoice } from "@/components/providers/VoiceProvider";

// Workspace Components
import { CommunitySwitcher } from "@/components/communities/workspace/CommunitySwitcher";
import { CommunityBrowseItem } from "@/components/communities/browse/CommunityCard";
import { ChannelList, ChannelItemData } from "@/components/communities/workspace/ChannelList";
import { VoiceControls } from "@/components/communities/workspace/VoiceControls";
import { ChatHeader } from "@/components/communities/workspace/ChatHeader";
import { MessageList } from "@/components/communities/workspace/MessageList";
import { Composer } from "@/components/communities/workspace/Composer";
import { MembersPanel } from "@/components/communities/workspace/MembersPanel";
import { ChatMessage } from "@/components/communities/workspace/MessageItem";
import { CommunityMemberItem, MemberStatusType } from "@/components/communities/workspace/MemberRow";

import { Loader2, AlertCircle, X, Plus } from "lucide-react";

export default function CommunityWorkspacePage({
  params,
}: {
  params: Promise<{ communityId: string; channelId: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { data: session } = useSession();

  const currentUserId = (session?.user as any)?.id || "";
  const currentUsername = session?.user?.name || (session?.user as any)?.username || "developer";
  const currentUserImage = session?.user?.image || null;

  // Communities and Active State
  const [joinedCommunities, setJoinedCommunities] = useState<CommunityBrowseItem[]>([]);
  const [activeCommunity, setActiveCommunity] = useState<CommunityBrowseItem | null>(null);
  const [activeChannel, setActiveChannel] = useState<ChannelItemData | null>(null);
  const [channels, setChannels] = useState<ChannelItemData[]>([]);
  const [members, setMembers] = useState<CommunityMemberItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Chat Messages & Scroll State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [replyTarget, setReplyTarget] = useState<ChatMessage | null>(null);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // UI Panels / Drawers (Desktop & Mobile)
  const [isMembersOpen, setIsMembersOpen] = useState(true);
  const [isMobileChannelDrawerOpen, setIsMobileChannelDrawerOpen] = useState(false);

  // Modals
  const [showCreateChannelModal, setShowCreateChannelModal] = useState(false);
  const [newChannelName, setNewChannelName] = useState("");
  const [newChannelType, setNewChannelType] = useState<"TEXT" | "VOICE">("TEXT");
  const [createChannelLoading, setCreateChannelLoading] = useState(false);

  // Voice Provider Hooks
  const {
    isConnected: isVoiceConnected,
    isConnecting: isVoiceConnecting,
    channelName: activeVoiceRoom,
    guildName: activeVoiceGuild,
    participants: voiceParticipants,
    isMuted: isMicMuted,
    isDeafened,
    error: voiceError,
    permissionDenied: voicePermissionDenied,
    joinVoiceChannel,
    leaveVoiceChannel,
    toggleMute,
    toggleDeafen,
  } = useVoice();

  // Scroll to bottom helper
  const scrollToBottom = () => {
    setTimeout(() => {
      if (chatScrollRef.current) {
        chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
      }
    }, 80);
  };

  // 1. Fetch all joined communities for the CommunitySwitcher
  const loadJoinedCommunities = useCallback(async () => {
    try {
      const res = await fetch("/api/communities");
      if (res.ok) {
        const data: CommunityBrowseItem[] = await res.json();
        const joined = data.filter((c) => c.isJoined || Boolean(c.userRole));
        setJoinedCommunities(joined);
      }
    } catch (err) {
      console.error("Failed to load joined communities:", err);
    }
  }, []);

  // 2. Load active community details and channels
  const loadActiveCommunity = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // The param can be slug or ID; fetch list first or fetch slug directly
      let slug = resolvedParams.communityId;
      const resList = await fetch("/api/communities");
      if (!resList.ok) throw new Error("Failed to load communities");
      const listData: CommunityBrowseItem[] = await resList.json();

      const found = listData.find(
        (c) =>
          c.id === resolvedParams.communityId ||
          c.slug === resolvedParams.communityId ||
          (resolvedParams.communityId === "codequest-official" && c.slug === "nexus-official") ||
          (resolvedParams.communityId === "nexus-official" && c.slug === "codequest-official")
      );

      if (found) {
        slug = found.slug;
      }

      const resDetail = await fetch(`/api/communities/${slug}`);
      if (!resDetail.ok) {
        throw new Error("Community not found or you do not have access");
      }

      const detail = await resDetail.json();
      detail.memberCount = detail.memberCount ?? detail.members?.length ?? 1;
      setActiveCommunity(detail);

      const commChannels: ChannelItemData[] = (detail.channels || []).map((ch: any) => ({
        id: ch.id,
        name: ch.name,
        type: ch.type,
      }));
      setChannels(commChannels);

      // Resolve active channel
      const requestedChannel =
        commChannels.find((ch) => ch.id === resolvedParams.channelId || ch.name === resolvedParams.channelId) ||
        commChannels.find((ch) => ch.type === "TEXT") ||
        commChannels[0] ||
        null;

      setActiveChannel(requestedChannel);

      // Format members list
      const formattedMembers: CommunityMemberItem[] = (detail.members || []).map((m: any) => {
        return {
          id: m.id,
          userId: m.userId,
          role: m.role,
          status: "online" as MemberStatusType,
          user: m.user,
        };
      });
      setMembers(formattedMembers);
    } catch (err: any) {
      console.error("Error loading community details:", err);
      setError(err.message || "Failed to load community");
    } finally {
      setIsLoading(false);
    }
  }, [resolvedParams.communityId, resolvedParams.channelId]);

  useEffect(() => {
    loadJoinedCommunities();
    loadActiveCommunity();
  }, [loadJoinedCommunities, loadActiveCommunity]);

  // 3. Load message history when active channel changes
  const loadMessages = useCallback(async () => {
    if (!activeCommunity || !activeChannel || activeChannel.type !== "TEXT") {
      setMessages([]);
      return;
    }

    try {
      const res = await fetch(
        `/api/communities/${activeCommunity.slug}/messages?channelId=${activeChannel.id}&limit=50`
      );
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
        setNextCursor(data.nextCursor || null);
        scrollToBottom();
      }
    } catch (err) {
      console.error("Failed to load channel messages:", err);
    }
  }, [activeCommunity, activeChannel]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  // 4. Cursor Pagination: Load Earlier Messages
  const handleLoadEarlierMessages = async () => {
    if (!nextCursor || !activeCommunity || !activeChannel || isLoadingMore) return;

    try {
      setIsLoadingMore(true);
      const res = await fetch(
        `/api/communities/${activeCommunity.slug}/messages?channelId=${activeChannel.id}&cursor=${nextCursor}&limit=50`
      );
      if (res.ok) {
        const data = await res.json();
        const older = data.messages || [];
        setMessages((prev) => [...older, ...prev]);
        setNextCursor(data.nextCursor || null);
      }
    } catch (err) {
      console.error("Failed to load older messages:", err);
    } finally {
      setIsLoadingMore(false);
    }
  };

  // 5. Realtime Socket Listeners for Chat
  useEffect(() => {
    if (!activeChannel || activeChannel.type !== "TEXT") return;

    const socket = getSocket();
    const currentChannelId = activeChannel.id;

    // Join channel socket room
    socket.emit("chat:channel:join", { channelId: currentChannelId });

    const handleNewMessage = (msg: ChatMessage & { clientTempId?: string }) => {
      if (msg.channelId === currentChannelId) {
        setMessages((prev) => {
          const idx = prev.findIndex(
            (m) =>
              (msg.clientTempId && m.id === msg.clientTempId) ||
              (m.pending && m.content === msg.content && m.userId === msg.userId)
          );
          if (idx !== -1) {
            const updated = [...prev];
            updated[idx] = { ...msg, pending: false, failed: false };
            return updated;
          }
          if (prev.some((m) => m.id === msg.id)) return prev;
          return [...prev, msg];
        });
        scrollToBottom();
      }
    };

    const handleMessageSent = (data: { clientTempId?: string; messageId: string }) => {
      if (data.clientTempId) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === data.clientTempId ? { ...m, id: data.messageId, pending: false, failed: false } : m
          )
        );
      }
    };

    const handleChatError = (data: { message: string; clientTempId?: string }) => {
      if (data.clientTempId) {
        setMessages((prev) =>
          prev.map((m) => (m.id === data.clientTempId ? { ...m, pending: false, failed: true } : m))
        );
      }
    };

    const handleMessageUpdated = (data: { id: string; channelId: string; content: string }) => {
      if (data.channelId === currentChannelId) {
        setMessages((prev) => prev.map((m) => (m.id === data.id ? { ...m, content: data.content } : m)));
      }
    };

    const handleMessageDeleted = (data: { messageId: string; channelId: string }) => {
      if (data.channelId === currentChannelId) {
        setMessages((prev) => prev.filter((m) => m.id !== data.messageId));
      }
    };

    const handleReactionUpdated = (data: {
      messageId: string;
      channelId: string;
      reactions: Record<string, string[]>;
    }) => {
      if (data.channelId === currentChannelId) {
        setMessages((prev) =>
          prev.map((m) => (m.id === data.messageId ? { ...m, reactions: data.reactions } : m))
        );
      }
    };

    const handleTypingUpdate = (data: { channelId: string; userId: string; username: string; isTyping: boolean }) => {
      if (data.channelId === currentChannelId && data.username !== currentUsername) {
        setTypingUsers((prev) => {
          if (data.isTyping) {
            return Array.from(new Set([...prev, data.username]));
          } else {
            return prev.filter((u) => u !== data.username);
          }
        });
      }
    };

    socket.on("chat:message:new", handleNewMessage);
    socket.on("chat:message:sent", handleMessageSent);
    socket.on("chat:error", handleChatError);
    socket.on("chat:message:updated", handleMessageUpdated);
    socket.on("chat:message:deleted", handleMessageDeleted);
    socket.on("chat:reaction:updated", handleReactionUpdated);
    socket.on("chat:typing:update", handleTypingUpdate);

    return () => {
      socket.emit("chat:channel:leave", { channelId: currentChannelId });
      socket.off("chat:message:new", handleNewMessage);
      socket.off("chat:message:sent", handleMessageSent);
      socket.off("chat:error", handleChatError);
      socket.off("chat:message:updated", handleMessageUpdated);
      socket.off("chat:message:deleted", handleMessageDeleted);
      socket.off("chat:reaction:updated", handleReactionUpdated);
      socket.off("chat:typing:update", handleTypingUpdate);
    };
  }, [activeChannel, currentUsername]);

  // Send message with optimistic update
  const handleSendMessage = (content: string) => {
    if (!activeChannel || !content.trim()) return;

    const tempId = `temp-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const optimisticMessage: ChatMessage = {
      id: tempId,
      channelId: activeChannel.id,
      userId: currentUserId || "user-current",
      content,
      createdAt: new Date().toISOString(),
      user: {
        id: currentUserId || "user-current",
        username: currentUsername,
        image: currentUserImage,
      },
      replyTo: replyTarget
        ? {
            id: replyTarget.id,
            username: replyTarget.user.username,
            content: replyTarget.content.slice(0, 80),
          }
        : null,
      pending: true,
      clientTempId: tempId,
    };

    setMessages((prev) => [...prev, optimisticMessage]);
    setReplyTarget(null);
    scrollToBottom();

    const socket = getSocket();
    socket.emit("chat:message:send", {
      channelId: activeChannel.id,
      content,
      replyToId: replyTarget?.id,
      clientTempId: tempId,
    });
  };

  // Reactions
  const handleReact = (messageId: string, emoji: string) => {
    if (!activeChannel) return;
    const socket = getSocket();
    socket.emit("chat:reaction:toggle", {
      messageId,
      channelId: activeChannel.id,
      emoji,
    });
  };

  // Typing debounce notification
  const handleTyping = (isTyping: boolean) => {
    if (!activeChannel) return;
    const socket = getSocket();
    socket.emit("chat:typing", { channelId: activeChannel.id, isTyping });
  };

  // Delete message
  const handleDeleteMessage = (messageId: string) => {
    if (!activeChannel) return;
    const socket = getSocket();
    socket.emit("chat:message:delete", {
      messageId,
      channelId: activeChannel.id,
    });
  };

  // Channel Click
  const handleSelectChannel = (channel: ChannelItemData) => {
    if (channel.type === "TEXT" || channel.type === "text") {
      setActiveChannel(channel);
      setIsMobileChannelDrawerOpen(false);
      router.push(`/communities/${activeCommunity?.slug || activeCommunity?.id}/${channel.id}`);
    } else if (channel.type === "VOICE" || channel.type === "voice") {
      if (activeCommunity) {
        joinVoiceChannel(channel.name, activeCommunity.name, activeCommunity.slug);
      }
    }
  };

  // Create Channel
  const handleCreateChannelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChannelName.trim() || !activeCommunity) return;

    try {
      setCreateChannelLoading(true);
      const res = await fetch(`/api/communities/${activeCommunity.slug}/channels`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newChannelName.trim().toLowerCase().replace(/\s+/g, "-"),
          type: newChannelType,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        alert(data.error || "Failed to create channel");
        return;
      }

      const created = await res.json();
      setShowCreateChannelModal(false);
      setNewChannelName("");
      setNewChannelType("TEXT");

      await loadActiveCommunity();

      if (created.type === "TEXT") {
        router.push(`/communities/${activeCommunity.slug}/${created.id}`);
      }
    } catch (err) {
      console.error("Failed to create channel:", err);
    } finally {
      setCreateChannelLoading(false);
    }
  };

  // Open Code snippet in Problem Studio
  const handleOpenInStudio = (code: string) => {
    try {
      localStorage.setItem("nexus_studio_import_code", code);
      router.push("/studio");
    } catch (e) {
      console.error("Failed to store snippet:", e);
    }
  };

  const isUserAdminOrOwner =
    activeCommunity?.userRole === "OWNER" || activeCommunity?.userRole === "ADMIN";

  if (isLoading) {
    return (
      <div className="flex-1 bg-[#0A0D14] flex flex-col items-center justify-center min-h-screen text-slate-400">
        <Loader2 className="h-8 w-8 animate-spin text-cyan-400 mb-3" />
        <span className="text-xs font-mono">Loading community workspace...</span>
      </div>
    );
  }

  if (error || !activeCommunity) {
    return (
      <div className="flex-1 bg-[#0A0D14] flex flex-col items-center justify-center min-h-screen text-center p-6">
        <AlertCircle className="h-10 w-10 text-rose-400 mb-3" />
        <h2 className="text-base font-bold text-white mb-1">Community unavailable</h2>
        <p className="text-xs text-slate-400 max-w-sm mb-4">{error || "Community not found"}</p>
        <button
          type="button"
          onClick={() => router.push("/communities")}
          className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-semibold text-white transition-colors"
        >
          Return to communities
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex h-screen overflow-hidden bg-[#0A0D14] text-slate-100 font-sans">
      {/* 
        COLUMN 1: Channel Panel (Desktop: fixed w-64, Mobile: hidden or slide-out drawer) 
      */}
      <aside
        className={`fixed md:relative inset-y-0 left-0 z-40 w-64 flex-shrink-0 bg-[#0E131F] border-r border-[#1E2638] flex flex-col transform transition-transform duration-200 ease-in-out md:translate-x-0 ${
          isMobileChannelDrawerOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* ONE Community Switcher dropdown at top (Replaces 2nd server rail) */}
        <CommunitySwitcher
          activeCommunity={activeCommunity}
          joinedCommunities={joinedCommunities}
          onOpenCreateModal={() => router.push("/communities")}
          onOpenJoinCodeModal={() => router.push("/communities")}
        />

        {/* Channel List */}
        <ChannelList
          channels={channels}
          activeChannelId={activeChannel?.id || ""}
          isAdmin={isUserAdminOrOwner}
          onSelectChannel={handleSelectChannel}
          onJoinVoice={(vName) => joinVoiceChannel(vName, activeCommunity.name, activeCommunity.slug)}
          onAddChannel={() => setShowCreateChannelModal(true)}
          activeVoiceRoomName={activeVoiceRoom}
          isVoiceConnected={isVoiceConnected}
        />

        {/* Voice Controls + User Status Footer (with Mic Permission Notice inside) */}
        <VoiceControls
          isConnected={isVoiceConnected}
          isConnecting={isVoiceConnecting}
          channelName={activeVoiceRoom}
          communityName={activeCommunity.name}
          isMuted={isMicMuted}
          isDeafened={isDeafened}
          permissionDenied={voicePermissionDenied}
          error={voiceError}
          onToggleMute={toggleMute}
          onToggleDeafen={toggleDeafen}
          onLeave={leaveVoiceChannel}
          onRetryPermission={() => {
            if (activeVoiceRoom) {
              joinVoiceChannel(activeVoiceRoom, activeCommunity.name, activeCommunity.slug);
            }
          }}
        />
      </aside>

      {/* Backdrop for mobile channel drawer */}
      {isMobileChannelDrawerOpen && (
        <div
          onClick={() => setIsMobileChannelDrawerOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
        />
      )}

      {/* 
        COLUMN 2: Chat Main Panel (Center) 
      */}
      <main className="flex-1 flex flex-col min-w-0 bg-[#0A0D14]">
        {/* Header */}
        <ChatHeader
          channelName={activeChannel?.name || "general"}
          topic={
            activeChannel?.name === "general"
              ? "General discussion, algorithm questions, and daily progress"
              : activeChannel?.name === "announcements"
              ? "Official announcements and contest updates"
              : undefined
          }
          communityName={activeCommunity.name}
          isMembersOpen={isMembersOpen}
          onToggleMembers={() => setIsMembersOpen(!isMembersOpen)}
          onMobileMenuToggle={() => setIsMobileChannelDrawerOpen(true)}
        />

        {/* Messages or Voice Room Banner */}
        {activeChannel?.type === "VOICE" || activeChannel?.type === "voice" ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-[#121722] border border-[#1E2638] flex items-center justify-center mb-4 text-cyan-400">
              <span className="font-bold text-2xl">🎙️</span>
            </div>
            <h3 className="text-base font-bold text-white">
              Voice Channel: {activeChannel.name}
            </h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">
              {isVoiceConnected && activeVoiceRoom === activeChannel.name
                ? "You are connected to this voice channel. Mute or deafen from the voice bar below."
                : "Click below to join this voice room and speak with your community."}
            </p>
            {(!isVoiceConnected || activeVoiceRoom !== activeChannel.name) && (
              <button
                type="button"
                onClick={() => joinVoiceChannel(activeChannel.name, activeCommunity.name, activeCommunity.slug)}
                className="mt-4 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-semibold text-white transition-colors"
              >
                Join voice room
              </button>
            )}
          </div>
        ) : (
          <>
            <MessageList
              ref={chatScrollRef}
              messages={messages}
              currentUserId={currentUserId}
              hasMore={Boolean(nextCursor)}
              isLoadingMore={isLoadingMore}
              onLoadMore={handleLoadEarlierMessages}
              onReply={(msg) => setReplyTarget(msg)}
              onReact={handleReact}
              onDelete={handleDeleteMessage}
              onOpenInStudio={handleOpenInStudio}
            />

            <Composer
              channelName={activeChannel?.name || "general"}
              replyTarget={replyTarget}
              typingUsers={typingUsers}
              onSendMessage={handleSendMessage}
              onClearReply={() => setReplyTarget(null)}
              onTyping={handleTyping}
            />
          </>
        )}
      </main>

      {/* 
        COLUMN 3: Members Panel (Desktop: collapsible w-60, Mobile: hidden/overlay) 
      */}
      <MembersPanel
        members={members}
        isOpen={isMembersOpen}
        onClose={() => setIsMembersOpen(false)}
      />

      {/* Modal: Create Channel */}
      {showCreateChannelModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0E131F] border border-[#1E2638] rounded-xl max-w-sm w-full p-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setShowCreateChannelModal(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <h2 className="text-base font-bold text-white mb-1">Create channel</h2>
            <p className="text-xs text-slate-400 mb-4">
              Add a text or voice channel to {activeCommunity.name}.
            </p>

            <form onSubmit={handleCreateChannelSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Channel type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewChannelType("TEXT")}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                      newChannelType === "TEXT"
                        ? "bg-cyan-950/60 border-cyan-500 text-cyan-300"
                        : "bg-[#121722] border-[#1E2638] text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    # Text
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewChannelType("VOICE")}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                      newChannelType === "VOICE"
                        ? "bg-cyan-950/60 border-cyan-500 text-cyan-300"
                        : "bg-[#121722] border-[#1E2638] text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    🔊 Voice
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Channel name
                </label>
                <div className="flex items-center rounded-lg bg-[#121722] border border-[#1E2638] overflow-hidden text-xs">
                  <span className="px-3 text-slate-500 font-mono">
                    {newChannelType === "TEXT" ? "#" : "🔊"}
                  </span>
                  <input
                    type="text"
                    required
                    value={newChannelName}
                    onChange={(e) =>
                      setNewChannelName(
                        e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, "-")
                      )
                    }
                    placeholder="e.g. system-design"
                    className="flex-1 bg-transparent py-2 pr-3 text-cyan-400 font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateChannelModal(false)}
                  className="px-3.5 py-1.5 rounded-lg bg-[#141A26] text-xs font-medium text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createChannelLoading}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-semibold text-white disabled:opacity-50"
                >
                  {createChannelLoading && <Loader2 className="h-3 w-3 animate-spin" />}
                  <span>Create channel</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
