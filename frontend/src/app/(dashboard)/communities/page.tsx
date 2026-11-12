"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Hash,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  PhoneIncoming,
  Users,
  Send,
  Plus,
  Shield,
  Trash2,
  Edit3,
  CornerDownRight,
  Smile,
  Code2,
  Check,
  Copy,
  X,
  Sparkles,
  MessageSquare,
  ShieldAlert,
  UserPlus,
  RefreshCw,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { getSocket } from "@/lib/socket";

interface ChannelData {
  id: string;
  name: string;
  type: string;
}

interface CommunityData {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon: string;
  memberCount: number;
  channelCount: number;
  channels: ChannelData[];
  userRole?: string | null;
  isJoined?: boolean;
}

interface MessageUser {
  id: string;
  username: string;
  image?: string | null;
  role?: string;
  profile?: {
    currentRank?: string;
    rating?: number;
  };
}

interface ChatMessage {
  id: string;
  channelId: string;
  userId: string;
  content: string;
  createdAt: string;
  user: MessageUser;
  replyTo?: {
    id: string;
    username: string;
    content: string;
  } | null;
  reactions?: Record<string, string[]>;
  pending?: boolean;
}

interface MemberData {
  id: string;
  userId: string;
  role: string;
  user: {
    id: string;
    username: string;
    image?: string | null;
    profile?: {
      currentRank?: string;
      rating?: number;
    };
  };
}

interface VoiceParticipant {
  id: string;
  username: string;
  muted: boolean;
  deafened: boolean;
  isSpeaking: boolean;
}

const EMOJI_OPTIONS = ["👍", "❤️", "🚀", "🔥", "💡"];

export default function CommunitiesPage() {
  const { data: session } = useSession();
  const currentUserId = (session?.user as { id?: string })?.id;
  const currentUsername = session?.user?.name || (session?.user as any)?.username || "developer";

  // Communities & Channel state
  const [communities, setCommunities] = useState<CommunityData[]>([]);
  const [activeCommunitySlug, setActiveCommunitySlug] = useState<string>("");
  const [activeCommunityDetail, setActiveCommunityDetail] = useState<any>(null);
  const [activeChannelId, setActiveChannelId] = useState<string>("");
  const [activeChannel, setActiveChannel] = useState<ChannelData | null>(null);
  const [loadingCommunities, setLoadingCommunities] = useState(true);

  // Chat messages & typing state
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [inputMsg, setInputMsg] = useState("");
  const [replyTarget, setReplyTarget] = useState<ChatMessage | null>(null);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editInput, setEditInput] = useState("");
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const typingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Modals state
  const [showCreateServer, setShowCreateServer] = useState(false);
  const [newServerName, setNewServerName] = useState("");
  const [newServerSlug, setNewServerSlug] = useState("");
  const [newServerDesc, setNewServerDesc] = useState("");
  const [newServerIcon, setNewServerIcon] = useState("⚡");

  const [showCreateChannel, setShowCreateChannel] = useState(false);
  const [newChannelName, setNewChannelName] = useState("");
  const [newChannelType, setNewChannelType] = useState("TEXT");

  // Voice Call & LiveKit state (Phase 7)
  const [activeVoiceRoom, setActiveVoiceRoom] = useState<string | null>(null);
  const [voiceToken, setVoiceToken] = useState<string | null>(null);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isDeafened, setIsDeafened] = useState(false);
  const [voiceParticipants, setVoiceParticipants] = useState<VoiceParticipant[]>([]);
  const [incomingCall, setIncomingCall] = useState<{ callerId: string; callerUsername: string; roomName: string } | null>(null);

  // Online users presence
  const [onlineUserIds, setOnlineUserIds] = useState<Set<string>>(new Set());

  // Copied code snippet notification
  const [copiedSnippetId, setCopiedSnippetId] = useState<string | null>(null);

  // 1. Fetch all communities on mount
  const fetchCommunities = useCallback(async () => {
    try {
      setLoadingCommunities(true);
      const res = await fetch("/api/communities");
      if (res.ok) {
        const data: CommunityData[] = await res.json();
        setCommunities(data);
        if (data.length > 0 && !activeCommunitySlug) {
          setActiveCommunitySlug(data[0].slug);
        }
      }
    } catch (err) {
      console.error("Failed to fetch communities:", err);
    } finally {
      setLoadingCommunities(false);
    }
  }, [activeCommunitySlug]);

  useEffect(() => {
    fetchCommunities();
  }, [fetchCommunities]);

  // 2. Fetch active community detail and select first channel
  useEffect(() => {
    if (!activeCommunitySlug) return;

    async function loadCommunity() {
      try {
        const res = await fetch(`/api/communities/${activeCommunitySlug}`);
        if (res.ok) {
          const detail = await res.json();
          setActiveCommunityDetail(detail);

          // Find default text channel
          const textChannels = detail.channels?.filter((c: ChannelData) => c.type === "TEXT") || [];
          if (textChannels.length > 0) {
            setActiveChannelId(textChannels[0].id);
            setActiveChannel(textChannels[0]);
          }
        }
      } catch (err) {
        console.error("Failed to load community detail:", err);
      }
    }

    loadCommunity();
  }, [activeCommunitySlug]);

  // 3. Fetch message history for selected channel
  useEffect(() => {
    if (!activeChannelId || !activeCommunitySlug) return;

    async function loadMessages() {
      try {
        const res = await fetch(`/api/communities/${activeCommunitySlug}/messages?channelId=${activeChannelId}&limit=50`);
        if (res.ok) {
          const data = await res.json();
          setMessages(data.messages || []);
          setNextCursor(data.nextCursor || null);
          scrollToBottom();
        }
      } catch (err) {
        console.error("Failed to load messages:", err);
      }
    }

    loadMessages();
  }, [activeChannelId, activeCommunitySlug]);

  const scrollToBottom = () => {
    setTimeout(() => {
      if (chatScrollRef.current) {
        chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
      }
    }, 100);
  };

  // 4. Connect to Socket.io for Realtime Chat & Voice
  useEffect(() => {
    const socket = getSocket();

    // Join channel socket room
    if (activeChannelId) {
      socket.emit("chat:channel:join", { channelId: activeChannelId });
    }

    // New Message event
    const handleNewMessage = (msg: ChatMessage) => {
      if (msg.channelId === activeChannelId) {
        setMessages((prev) => {
          // Replace matching pending message if any
          const idx = prev.findIndex((m) => m.pending && m.content === msg.content && m.userId === msg.userId);
          if (idx !== -1) {
            const updated = [...prev];
            updated[idx] = msg;
            return updated;
          }
          return [...prev, msg];
        });
        scrollToBottom();
      }
    };

    // Message Updated event
    const handleMessageUpdated = (data: { id: string; channelId: string; content: string }) => {
      if (data.channelId === activeChannelId) {
        setMessages((prev) => prev.map((m) => (m.id === data.id ? { ...m, content: data.content } : m)));
      }
    };

    // Message Deleted event
    const handleMessageDeleted = (data: { messageId: string; channelId: string }) => {
      if (data.channelId === activeChannelId) {
        setMessages((prev) => prev.filter((m) => m.id !== data.messageId));
      }
    };

    // Reactions Updated event
    const handleReactionUpdated = (data: { messageId: string; channelId: string; reactions: Record<string, string[]> }) => {
      if (data.channelId === activeChannelId) {
        setMessages((prev) =>
          prev.map((m) => (m.id === data.messageId ? { ...m, reactions: data.reactions } : m))
        );
      }
    };

    // Typing Update event
    const handleTypingUpdate = (data: { channelId: string; userId: string; username: string; isTyping: boolean }) => {
      if (data.channelId === activeChannelId && data.username !== currentUsername) {
        setTypingUsers((prev) => {
          if (data.isTyping) {
            return Array.from(new Set([...prev, data.username]));
          } else {
            return prev.filter((u) => u !== data.username);
          }
        });
      }
    };

    // Voice Participants event
    const handleVoiceParticipants = (data: { roomName: string; participants: VoiceParticipant[] }) => {
      if (data.roomName === activeVoiceRoom) {
        setVoiceParticipants(data.participants);
      }
    };

    // Voice Speaking Update event
    const handleSpeakingUpdate = (data: { roomName: string; userId: string; isSpeaking: boolean }) => {
      if (data.roomName === activeVoiceRoom) {
        setVoiceParticipants((prev) =>
          prev.map((p) => (p.id === data.userId ? { ...p, isSpeaking: data.isSpeaking } : p))
        );
      }
    };

    // Incoming Call event
    const handleIncomingCall = (data: { callerId: string; callerUsername: string; roomName: string }) => {
      setIncomingCall(data);
    };

    // Call Ended event
    const handleCallEnded = () => {
      setActiveVoiceRoom(null);
      setVoiceToken(null);
      setIncomingCall(null);
    };

    // Presence update
    const handlePresence = (data: { userId: string; online: boolean }) => {
      setOnlineUserIds((prev) => {
        const next = new Set(prev);
        if (data.online) next.add(data.userId);
        else next.delete(data.userId);
        return next;
      });
    };

    socket.on("chat:message:new", handleNewMessage);
    socket.on("chat:message:updated", handleMessageUpdated);
    socket.on("chat:message:deleted", handleMessageDeleted);
    socket.on("chat:reaction:updated", handleReactionUpdated);
    socket.on("chat:typing:update", handleTypingUpdate);
    socket.on("voice:room:participants", handleVoiceParticipants);
    socket.on("voice:speaking:update", handleSpeakingUpdate);
    socket.on("voice:call:incoming", handleIncomingCall);
    socket.on("voice:call:ended", handleCallEnded);
    socket.on("presence:update", handlePresence);

    return () => {
      if (activeChannelId) {
        socket.emit("chat:channel:leave", { channelId: activeChannelId });
      }
      socket.off("chat:message:new", handleNewMessage);
      socket.off("chat:message:updated", handleMessageUpdated);
      socket.off("chat:message:deleted", handleMessageDeleted);
      socket.off("chat:reaction:updated", handleReactionUpdated);
      socket.off("chat:typing:update", handleTypingUpdate);
      socket.off("voice:room:participants", handleVoiceParticipants);
      socket.off("voice:speaking:update", handleSpeakingUpdate);
      socket.off("voice:call:incoming", handleIncomingCall);
      socket.off("voice:call:ended", handleCallEnded);
      socket.off("presence:update", handlePresence);
    };
  }, [activeChannelId, activeVoiceRoom, currentUsername]);

  // Handle typing debounce
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputMsg(e.target.value);
    const socket = getSocket();

    if (activeChannelId) {
      socket.emit("chat:typing", { channelId: activeChannelId, isTyping: true });

      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      typingTimerRef.current = setTimeout(() => {
        socket.emit("chat:typing", { channelId: activeChannelId, isTyping: false });
      }, 1500);
    }
  };

  // Send message handler with optimistic UI
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim() || !activeChannelId) return;

    const content = inputMsg.trim();
    const tempId = `temp-${Date.now()}`;

    // Optimistic message
    const optimisticMessage: ChatMessage = {
      id: tempId,
      channelId: activeChannelId,
      userId: currentUserId || "temp-user",
      content,
      createdAt: new Date().toISOString(),
      user: {
        id: currentUserId || "temp-user",
        username: currentUsername,
      },
      replyTo: replyTarget
        ? {
            id: replyTarget.id,
            username: replyTarget.user.username,
            content: replyTarget.content.slice(0, 100),
          }
        : null,
      pending: true,
    };

    setMessages((prev) => [...prev, optimisticMessage]);
    setInputMsg("");
    setReplyTarget(null);
    scrollToBottom();

    // Emit over socket
    const socket = getSocket();
    socket.emit("chat:message:send", {
      channelId: activeChannelId,
      content,
      replyTo: optimisticMessage.replyTo,
    });
  };

  // Edit message handler
  const handleSaveEdit = (messageId: string) => {
    if (!editInput.trim() || !activeChannelId) return;
    const socket = getSocket();
    socket.emit("chat:message:edit", {
      messageId,
      channelId: activeChannelId,
      content: editInput.trim(),
    });
    setEditingMessageId(null);
    setEditInput("");
  };

  // Delete message handler
  const handleDeleteMessage = (messageId: string) => {
    if (!activeChannelId) return;
    const socket = getSocket();
    socket.emit("chat:message:delete", {
      messageId,
      channelId: activeChannelId,
    });
  };

  // Reaction toggle handler
  const handleToggleReaction = (messageId: string, emoji: string) => {
    if (!activeChannelId) return;
    const socket = getSocket();
    socket.emit("chat:reaction:toggle", {
      messageId,
      channelId: activeChannelId,
      emoji,
    });
  };

  // Voice Channel Join (Phase 7)
  const handleJoinVoiceChannel = async (roomName: string) => {
    if (activeVoiceRoom === roomName) return; // already in this room

    try {
      const res = await fetch("/api/voice/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomName,
          roomType: "COMMUNITY_VOICE",
          communitySlug: activeCommunitySlug,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setVoiceToken(data.token);
        setActiveVoiceRoom(roomName);

        // Tell socket we joined
        const socket = getSocket();
        socket.emit("voice:room:join", {
          roomName,
          muted: isMicMuted,
          deafened: isDeafened,
        });
      }
    } catch (err) {
      console.error("Failed to join voice channel:", err);
    }
  };

  // Voice Channel Leave
  const handleLeaveVoice = () => {
    if (!activeVoiceRoom) return;
    const socket = getSocket();
    socket.emit("voice:room:leave", { roomName: activeVoiceRoom });
    setActiveVoiceRoom(null);
    setVoiceToken(null);
    setVoiceParticipants([]);
  };

  // Toggle Mute
  const handleToggleMute = () => {
    const nextMuted = !isMicMuted;
    setIsMicMuted(nextMuted);
    if (activeVoiceRoom) {
      const socket = getSocket();
      socket.emit("voice:state:update", {
        roomName: activeVoiceRoom,
        muted: nextMuted,
        deafened: isDeafened,
      });
    }
  };

  // Toggle Deafen
  const handleToggleDeafen = () => {
    const nextDeafened = !isDeafened;
    setIsDeafened(nextDeafened);
    if (activeVoiceRoom) {
      const socket = getSocket();
      socket.emit("voice:state:update", {
        roomName: activeVoiceRoom,
        muted: isMicMuted,
        deafened: nextDeafened,
      });
    }
  };

  // Create Server
  const handleCreateServer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServerName.trim() || !newServerSlug.trim()) return;

    try {
      const res = await fetch("/api/communities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newServerName.trim(),
          slug: newServerSlug.trim().toLowerCase(),
          description: newServerDesc.trim(),
          icon: newServerIcon,
        }),
      });

      if (res.ok) {
        const created = await res.json();
        setShowCreateServer(false);
        setNewServerName("");
        setNewServerSlug("");
        setNewServerDesc("");
        await fetchCommunities();
        setActiveCommunitySlug(created.slug);
      }
    } catch (err) {
      console.error("Error creating server:", err);
    }
  };

  // Create Channel
  const handleCreateChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChannelName.trim() || !activeCommunitySlug) return;

    try {
      const res = await fetch(`/api/communities/${activeCommunitySlug}/channels`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newChannelName.trim(),
          type: newChannelType,
        }),
      });

      if (res.ok) {
        const created = await res.json();
        setShowCreateChannel(false);
        setNewChannelName("");
        // Reload community details to show new channel
        const detailRes = await fetch(`/api/communities/${activeCommunitySlug}`);
        if (detailRes.ok) {
          const detail = await detailRes.json();
          setActiveCommunityDetail(detail);
          setActiveChannelId(created.id);
          setActiveChannel(created);
        }
      }
    } catch (err) {
      console.error("Error creating channel:", err);
    }
  };

  // Delete Channel (Admin/Owner)
  const handleDeleteChannel = async (channelId: string) => {
    if (!confirm("Are you sure you want to delete this channel?")) return;
    try {
      const res = await fetch(`/api/communities/${activeCommunitySlug}/channels/${channelId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        const detailRes = await fetch(`/api/communities/${activeCommunitySlug}`);
        if (detailRes.ok) {
          const detail = await detailRes.json();
          setActiveCommunityDetail(detail);
          const firstText = detail.channels?.find((c: ChannelData) => c.type === "TEXT");
          if (firstText) {
            setActiveChannelId(firstText.id);
            setActiveChannel(firstText);
          }
        }
      }
    } catch (err) {
      console.error("Error deleting channel:", err);
    }
  };

  // Moderation Action (Kick, Promote, Demote)
  const handleModeration = async (targetUserId: string, action: string) => {
    try {
      const res = await fetch(`/api/communities/${activeCommunitySlug}/moderation`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId, action }),
      });
      if (res.ok) {
        const detailRes = await fetch(`/api/communities/${activeCommunitySlug}`);
        if (detailRes.ok) {
          setActiveCommunityDetail(await detailRes.json());
        }
      }
    } catch (err) {
      console.error("Moderation error:", err);
    }
  };

  // Start DM with user
  const handleStartDM = async (targetUserId: string) => {
    try {
      const res = await fetch(`/api/communities/dm/${targetUserId}`);
      if (res.ok) {
        const data = await res.json();
        setActiveCommunitySlug(data.communitySlug);
        setActiveChannelId(data.channel.id);
        setActiveChannel(data.channel);
      }
    } catch (err) {
      console.error("Error opening DM channel:", err);
    }
  };

  // Markdown code snippet renderer with copy button
  const renderMessageContent = (content: string, messageId: string) => {
    // Detect code blocks: ```lang ... ```
    const codeBlockRegex = /```([a-zA-Z0-9]*)\n([\s\S]*?)```/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      const beforeText = content.substring(lastIndex, match.index);
      if (beforeText) {
        parts.push(renderInlineFormatting(beforeText));
      }

      const lang = match[1] || "code";
      const codeSnippet = match[2];
      const snippetId = `${messageId}-${match.index}`;

      parts.push(
        <div key={snippetId} className="my-2 rounded-xl overflow-hidden border border-surface-border bg-[#0B0D13]">
          <div className="flex items-center justify-between px-3 py-1.5 bg-[#121622] border-b border-surface-border text-[10px] font-mono text-slate-400">
            <span className="uppercase text-nexus-cyan font-bold">{lang}</span>
            <button
              onClick={() => {
                navigator.clipboard.writeText(codeSnippet);
                setCopiedSnippetId(snippetId);
                setTimeout(() => setCopiedSnippetId(null), 2000);
              }}
              className="flex items-center gap-1 hover:text-white transition-colors"
            >
              {copiedSnippetId === snippetId ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" /> Copied
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" /> Copy
                </>
              )}
            </button>
          </div>
          <pre className="p-3 text-[11px] font-mono text-slate-200 overflow-x-auto leading-relaxed">
            <code>{codeSnippet}</code>
          </pre>
        </div>
      );

      lastIndex = match.index + match[0].length;
    }

    const remainingText = content.substring(lastIndex);
    if (remainingText) {
      parts.push(renderInlineFormatting(remainingText));
    }

    return parts;
  };

  // Inline formatting (@mentions, bold, inline code)
  const renderInlineFormatting = (text: string) => {
    // Split by @mentions
    const mentionRegex = /(@[a-zA-Z0-9_-]+)/g;
    const parts = text.split(mentionRegex);

    return parts.map((part, i) => {
      if (part.startsWith("@")) {
        const isSelf = part.slice(1).toLowerCase() === currentUsername.toLowerCase();
        return (
          <span
            key={i}
            className={`font-bold px-1.5 py-0.5 rounded text-[11px] ${
              isSelf
                ? "bg-nexus-purple/30 text-nexus-purpleGlow border border-nexus-purple/40"
                : "bg-nexus-cyan/20 text-nexus-cyan"
            }`}
          >
            {part}
          </span>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  const isOwnerOrAdmin =
    activeCommunityDetail?.currentUserRole === "OWNER" || activeCommunityDetail?.currentUserRole === "ADMIN";

  return (
    <div className="h-[calc(100vh-6.5rem)] flex flex-col space-y-3">
      {/* Top Breadcrumb & Action Header */}
      <div className="flex items-center justify-between pb-2 border-b border-surface-border">
        <div>
          <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Users className="w-6 h-6 text-nexus-cyan" /> Communities & Collaborative Hub
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time group chat channels, Markdown coding discussions, and LiveKit voice rooms.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCreateServer(true)}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-nexus-purple to-nexus-blue text-xs font-bold text-white shadow-glow-purple flex items-center gap-1.5 hover:opacity-95 transition-all"
          >
            <Plus className="w-3.5 h-3.5" /> Create Server
          </button>
        </div>
      </div>

      {/* Main 4-Column Discord / Slack Workspace */}
      <div className="flex-1 grid grid-cols-12 gap-3 min-h-0 overflow-hidden">
        {/* 1. Server Icons Strip (Col 1) */}
        <div className="col-span-1 glass-card rounded-2xl border border-surface-border p-2 flex flex-col items-center gap-2.5 overflow-y-auto bg-surface-card/60">
          {loadingCommunities ? (
            <div className="w-8 h-8 rounded-full border-2 border-nexus-purple border-t-transparent animate-spin my-4" />
          ) : (
            communities.map((comm) => (
              <button
                key={comm.id}
                onClick={() => setActiveCommunitySlug(comm.slug)}
                title={comm.name}
                className={`w-11 h-11 rounded-2xl flex items-center justify-center text-lg font-bold transition-all relative group ${
                  activeCommunitySlug === comm.slug
                    ? "bg-nexus-purple text-white shadow-glow-purple rounded-xl"
                    : "bg-background/80 text-slate-300 hover:bg-surface-hover hover:rounded-xl border border-surface-border"
                }`}
              >
                <span>{comm.icon || comm.name[0]}</span>
                {/* Active Indicator Bar */}
                {activeCommunitySlug === comm.slug && (
                  <div className="absolute -left-2 top-2.5 bottom-2.5 w-1 bg-nexus-cyan rounded-r-full shadow-glow-cyan" />
                )}
              </button>
            ))
          )}

          <div className="w-6 h-[1px] bg-surface-border my-1" />

          {/* Plus Add Server Button */}
          <button
            onClick={() => setShowCreateServer(true)}
            title="Create New Server"
            className="w-11 h-11 rounded-2xl border border-dashed border-slate-600 flex items-center justify-center text-slate-400 hover:text-white hover:border-nexus-cyan transition-all"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>

        {/* 2. Channel Sidebar (Col 2 - 3 Cols) */}
        <div className="col-span-3 glass-card rounded-2xl border border-surface-border flex flex-col min-h-0 overflow-hidden bg-surface-card/40">
          {/* Server Header */}
          <div className="p-3.5 border-b border-surface-border bg-surface/80 flex items-center justify-between">
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-white truncate flex items-center gap-1.5">
                <span>{activeCommunityDetail?.icon || "⚡"}</span>
                <span className="truncate">{activeCommunityDetail?.name || "Server"}</span>
              </div>
              <div className="text-[10px] text-slate-400 font-mono">
                {activeCommunityDetail?.members?.length || 1} members • {activeCommunityDetail?.currentUserRole || "MEMBER"}
              </div>
            </div>

            {isOwnerOrAdmin && (
              <button
                onClick={() => setShowCreateChannel(true)}
                title="Add Channel"
                className="p-1.5 rounded-lg hover:bg-surface-hover text-slate-400 hover:text-nexus-cyan transition-all"
              >
                <Plus className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Channels Roster */}
          <div className="flex-1 p-3 overflow-y-auto space-y-4">
            {/* Text Channels */}
            <div>
              <div className="text-[10px] font-bold uppercase text-slate-400 tracking-wider mb-2 flex items-center justify-between">
                <span>Text Channels</span>
                <span className="font-mono text-[9px] text-slate-500">
                  {activeCommunityDetail?.channels?.filter((c: ChannelData) => c.type === "TEXT").length || 0}
                </span>
              </div>

              <div className="space-y-1">
                {activeCommunityDetail?.channels
                  ?.filter((c: ChannelData) => c.type === "TEXT")
                  .map((ch: ChannelData) => (
                    <div
                      key={ch.id}
                      onClick={() => {
                        setActiveChannelId(ch.id);
                        setActiveChannel(ch);
                      }}
                      className={`group w-full px-2.5 py-1.5 rounded-xl text-left text-xs font-mono flex items-center justify-between cursor-pointer transition-all ${
                        activeChannelId === ch.id
                          ? "bg-nexus-purple/20 text-nexus-purpleGlow font-bold border border-nexus-purple/30"
                          : "text-slate-400 hover:text-white hover:bg-surface-hover"
                      }`}
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        <Hash className="w-3.5 h-3.5 shrink-0 opacity-70" />
                        <span className="truncate">{ch.name}</span>
                      </span>

                      {isOwnerOrAdmin && activeCommunityDetail.channels.length > 1 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteChannel(ch.id);
                          }}
                          className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 transition-opacity"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
              </div>
            </div>

            {/* Voice Channels (LiveKit) */}
            <div>
              <div className="text-[10px] font-bold uppercase text-slate-400 tracking-wider mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> Voice Channels
                </span>
                <span className="font-mono text-[9px] text-emerald-400">LiveKit</span>
              </div>

              <div className="space-y-1.5">
                {activeCommunityDetail?.channels
                  ?.filter((c: ChannelData) => c.type === "VOICE")
                  .map((ch: ChannelData) => {
                    const isInRoom = activeVoiceRoom === ch.name;
                    return (
                      <div key={ch.id} className="space-y-1">
                        <div
                          onClick={() => handleJoinVoiceChannel(ch.name)}
                          className={`w-full px-2.5 py-2 rounded-xl text-left text-xs flex items-center justify-between cursor-pointer transition-all border ${
                            isInRoom
                              ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300 font-bold"
                              : "bg-background/40 border-surface-border text-slate-300 hover:bg-surface-hover"
                          }`}
                        >
                          <span className="flex items-center gap-2 truncate">
                            <Volume2 className={`w-3.5 h-3.5 ${isInRoom ? "text-emerald-400 animate-pulse" : "text-slate-400"}`} />
                            <span className="truncate">{ch.name}</span>
                          </span>

                          <span className="text-[10px] font-mono text-slate-400">
                            {isInRoom ? `${voiceParticipants.length} Connected` : "Join"}
                          </span>
                        </div>

                        {/* Active Voice Room Participants List */}
                        {isInRoom && (
                          <div className="pl-6 pr-2 py-1 space-y-1">
                            {voiceParticipants.map((p) => (
                              <div key={p.id} className="flex items-center justify-between text-[11px] text-slate-300">
                                <span className="flex items-center gap-1.5">
                                  <span
                                    className={`w-2 h-2 rounded-full ${
                                      p.isSpeaking ? "bg-emerald-400 ring-2 ring-emerald-400/50 animate-pulse" : "bg-slate-600"
                                    }`}
                                  />
                                  <span>{p.username}</span>
                                </span>
                                <div className="flex items-center gap-1 text-slate-400">
                                  {p.muted && <MicOff className="w-2.5 h-2.5 text-rose-400" />}
                                  {p.deafened && <VolumeX className="w-2.5 h-2.5 text-rose-400" />}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>

          {/* Voice Dock & Audio Controls (Bottom of Channel Col) */}
          {activeVoiceRoom && (
            <div className="p-3 border-t border-surface-border bg-surface/90 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-emerald-400 font-bold text-[11px]">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  Connected: {activeVoiceRoom}
                </span>
                <button
                  onClick={handleLeaveVoice}
                  title="Disconnect Voice"
                  className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 transition-colors"
                >
                  <PhoneOff className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleToggleMute}
                  className={`py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 border transition-all ${
                    isMicMuted
                      ? "bg-rose-500/20 text-rose-400 border-rose-500/30"
                      : "bg-background/60 text-slate-300 border-surface-border hover:bg-surface-hover"
                  }`}
                >
                  {isMicMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-emerald-400" />}
                  <span>{isMicMuted ? "Muted" : "Mute"}</span>
                </button>

                <button
                  onClick={handleToggleDeafen}
                  className={`py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 border transition-all ${
                    isDeafened
                      ? "bg-rose-500/20 text-rose-400 border-rose-500/30"
                      : "bg-background/60 text-slate-300 border-surface-border hover:bg-surface-hover"
                  }`}
                >
                  {isDeafened ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-nexus-cyan" />}
                  <span>{isDeafened ? "Deafened" : "Deafen"}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 3. Center Chat Feed (Col 3 - 6 Cols) */}
        <div className="col-span-6 glass-card rounded-2xl border border-surface-border flex flex-col min-h-0 overflow-hidden bg-surface-card/30">
          {/* Channel Bar Header */}
          <div className="px-5 py-3 border-b border-surface-border bg-surface/90 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Hash className="w-4 h-4 text-nexus-purpleGlow" />
              <span className="text-xs font-bold text-white font-mono">{activeChannel?.name || "general"}</span>
              <span className="text-[11px] text-slate-400 ml-2 hidden md:inline">
                {activeCommunityDetail?.description || "Channel discussion and code collaboration."}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-nexus-purple/10 border border-nexus-purple/30 text-[10px] font-mono text-nexus-purpleGlow">
                Live Realtime
              </span>
            </div>
          </div>

          {/* Messages Timeline */}
          <div ref={chatScrollRef} className="flex-1 p-5 overflow-y-auto space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400 space-y-2">
                <MessageSquare className="w-8 h-8 text-slate-600" />
                <p className="text-xs">No messages yet in #{activeChannel?.name}.</p>
                <p className="text-[11px] text-slate-500">Be the first to start the algorithm conversation!</p>
              </div>
            ) : (
              messages.map((m) => {
                const isAuthor = m.userId === currentUserId;
                const isEditing = editingMessageId === m.id;

                return (
                  <div key={m.id} className="group relative flex items-start gap-3 hover:bg-white/[0.02] p-2 rounded-xl transition-colors">
                    {/* User Avatar */}
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-nexus-purple to-nexus-blue flex items-center justify-center font-bold text-xs text-white shrink-0 shadow-glow-purple">
                      {m.user?.username ? m.user.username[0].toUpperCase() : "U"}
                    </div>

                    {/* Message Body */}
                    <div className="flex-1 space-y-1 min-w-0">
                      {/* Header line: username, rank badge, timestamp */}
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white">{m.user?.username || "Anonymous"}</span>

                        {m.user?.profile?.currentRank && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold bg-nexus-cyan/15 text-nexus-cyan border border-nexus-cyan/30">
                            {m.user.profile.currentRank}
                          </span>
                        )}

                        <span className="text-[10px] text-slate-500 font-mono">
                          {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>

                        {m.pending && (
                          <span className="text-[9px] text-amber-400 font-mono animate-pulse">Sending...</span>
                        )}
                      </div>

                      {/* Quoted Reply if any */}
                      {m.replyTo && (
                        <div className="p-2 rounded-lg bg-background/60 border-l-2 border-nexus-purple text-[10px] text-slate-400 flex items-center gap-1.5 my-1">
                          <CornerDownRight className="w-3 h-3 text-nexus-purpleGlow shrink-0" />
                          <span className="font-bold text-slate-300">@{m.replyTo.username}:</span>
                          <span className="truncate">{m.replyTo.content}</span>
                        </div>
                      )}

                      {/* Content rendering or inline edit */}
                      {isEditing ? (
                        <div className="space-y-2 pt-1">
                          <input
                            type="text"
                            value={editInput}
                            onChange={(e) => setEditInput(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg bg-background border border-surface-border text-xs text-white focus:outline-none focus:border-nexus-purple"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleSaveEdit(m.id)}
                              className="px-2.5 py-1 rounded bg-nexus-purple text-[10px] font-bold text-white"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingMessageId(null)}
                              className="px-2.5 py-1 rounded bg-surface-card text-[10px] text-slate-400"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="text-xs text-slate-200 leading-relaxed break-words">
                          {renderMessageContent(m.content, m.id)}
                        </div>
                      )}

                      {/* Reactions Badges */}
                      {m.reactions && Object.keys(m.reactions).length > 0 && (
                        <div className="flex flex-wrap items-center gap-1 pt-1.5">
                          {Object.entries(m.reactions).map(([emoji, users]) => {
                            if (!users || users.length === 0) return null;
                            const hasReacted = users.includes(currentUsername);
                            return (
                              <button
                                key={emoji}
                                onClick={() => handleToggleReaction(m.id, emoji)}
                                className={`px-2 py-0.5 rounded-md text-[11px] font-mono flex items-center gap-1 transition-all border ${
                                  hasReacted
                                    ? "bg-nexus-purple/20 border-nexus-purple text-nexus-purpleGlow"
                                    : "bg-background/40 border-surface-border text-slate-400 hover:text-white"
                                }`}
                              >
                                <span>{emoji}</span>
                                <span className="text-[10px]">{users.length}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Hover Actions Toolbar */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute right-2 top-2 bg-surface-card/90 border border-surface-border rounded-lg p-1 flex items-center gap-1 shadow-lg">
                      {/* Emoji Quick Picker */}
                      {EMOJI_OPTIONS.map((emoji) => (
                        <button
                          key={emoji}
                          onClick={() => handleToggleReaction(m.id, emoji)}
                          className="hover:scale-125 transition-transform text-xs px-1"
                        >
                          {emoji}
                        </button>
                      ))}

                      <div className="w-[1px] h-3 bg-surface-border mx-0.5" />

                      {/* Reply Button */}
                      <button
                        onClick={() => setReplyTarget(m)}
                        title="Reply"
                        className="p-1 hover:text-nexus-cyan text-slate-400 transition-colors"
                      >
                        <CornerDownRight className="w-3.5 h-3.5" />
                      </button>

                      {/* Edit Button (if author or admin) */}
                      {(isAuthor || isOwnerOrAdmin) && (
                        <button
                          onClick={() => {
                            setEditingMessageId(m.id);
                            setEditInput(m.content);
                          }}
                          title="Edit"
                          className="p-1 hover:text-amber-400 text-slate-400 transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {/* Delete Button (if author or admin) */}
                      {(isAuthor || isOwnerOrAdmin) && (
                        <button
                          onClick={() => handleDeleteMessage(m.id)}
                          title="Delete"
                          className="p-1 hover:text-rose-400 text-slate-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Typing Indicator Bar */}
          {typingUsers.length > 0 && (
            <div className="px-5 py-1 text-[11px] text-slate-400 font-mono flex items-center gap-1.5 animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-nexus-cyan" />
              <span>{typingUsers.join(", ")} {typingUsers.length === 1 ? "is" : "are"} typing...</span>
            </div>
          )}

          {/* Reply Banner */}
          {replyTarget && (
            <div className="px-5 py-1.5 bg-[#121520] border-t border-surface-border flex items-center justify-between text-xs text-slate-300">
              <span className="flex items-center gap-2 truncate">
                <CornerDownRight className="w-3.5 h-3.5 text-nexus-purpleGlow shrink-0" />
                <span>Replying to <strong className="text-white">@{replyTarget.user.username}</strong>:</span>
                <span className="text-slate-400 truncate">{replyTarget.content}</span>
              </span>
              <button onClick={() => setReplyTarget(null)} className="text-slate-400 hover:text-white">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Message Input Form */}
          <form onSubmit={handleSendMessage} className="p-3.5 border-t border-surface-border bg-surface/60 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setInputMsg((prev) => `${prev}\`\`\`typescript\n// Your solution\n\`\`\``);
              }}
              title="Insert Code Block"
              className="p-2.5 rounded-xl bg-background/80 border border-surface-border text-slate-400 hover:text-nexus-cyan hover:border-nexus-cyan transition-all"
            >
              <Code2 className="w-4 h-4" />
            </button>

            <input
              type="text"
              value={inputMsg}
              onChange={handleInputChange}
              placeholder={`Message #${activeChannel?.name || "general"}... (Use @username to mention)`}
              className="flex-1 px-4 py-2.5 rounded-xl bg-background/80 border border-surface-border text-xs text-white focus:outline-none focus:border-nexus-purple transition-all"
            />

            <button
              type="submit"
              disabled={!inputMsg.trim()}
              className="p-2.5 rounded-xl bg-nexus-purple hover:bg-nexus-purpleGlow text-white transition-all shadow-glow-purple disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* 4. Right Members & Direct Messages Roster (Col 4 - 2 Cols) */}
        <div className="col-span-2 glass-card rounded-2xl border border-surface-border p-3.5 flex flex-col min-h-0 overflow-y-auto space-y-4 bg-surface-card/40">
          <div>
            <div className="text-[10px] font-bold uppercase text-slate-400 tracking-wider mb-2 flex items-center justify-between">
              <span>Members</span>
              <span className="font-mono text-[9px] text-slate-500">
                {activeCommunityDetail?.members?.length || 0}
              </span>
            </div>

            <div className="space-y-1.5">
              {activeCommunityDetail?.members?.map((m: MemberData) => {
                const isSelf = m.userId === currentUserId;
                const isOnline = onlineUserIds.has(m.userId) || isSelf;

                return (
                  <div
                    key={m.id}
                    className="group p-2 rounded-xl hover:bg-surface-hover transition-colors flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="relative shrink-0">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-nexus-purple to-indigo-600 flex items-center justify-center font-bold text-[10px] text-white">
                          {m.user?.username ? m.user.username[0].toUpperCase() : "U"}
                        </div>
                        <span
                          className={`absolute bottom-0 right-0 w-2 h-2 rounded-full border border-background ${
                            isOnline ? "bg-emerald-400" : "bg-slate-600"
                          }`}
                        />
                      </div>

                      <div className="min-w-0">
                        <div className="font-bold text-white text-[11px] truncate flex items-center gap-1">
                          <span className="truncate">{m.user?.username}</span>
                          {m.role === "OWNER" && <Shield className="w-2.5 h-2.5 text-amber-400 shrink-0" />}
                          {m.role === "ADMIN" && <Shield className="w-2.5 h-2.5 text-nexus-cyan shrink-0" />}
                        </div>
                        <div className="text-[9px] text-slate-400 font-mono">
                          {m.user?.profile?.rating ? `${m.user.profile.rating} ELO` : "Novice"}
                        </div>
                      </div>
                    </div>

                    {/* Member Quick Action (DM or Kick) */}
                    {!isSelf && (
                      <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                        <button
                          onClick={() => handleStartDM(m.userId)}
                          title="Send Direct Message"
                          className="p-1 rounded text-slate-400 hover:text-nexus-cyan"
                        >
                          <MessageSquare className="w-3 h-3" />
                        </button>

                        {isOwnerOrAdmin && (
                          <button
                            onClick={() => handleModeration(m.userId, "KICK")}
                            title="Kick Member"
                            className="p-1 rounded text-slate-400 hover:text-rose-400"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Incoming Friend Voice Call Modal (Phase 7) */}
      {incomingCall && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card max-w-sm w-full p-6 rounded-2xl border border-surface-border text-center space-y-4 bg-surface-card shadow-2xl animate-in fade-in zoom-in">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
              <PhoneIncoming className="w-7 h-7 text-emerald-400 animate-bounce" />
            </div>

            <div>
              <h3 className="text-base font-extrabold text-white">Incoming Voice Call</h3>
              <p className="text-xs text-slate-300 mt-1">
                <strong className="text-nexus-cyan">@{incomingCall.callerUsername}</strong> is calling you to a live audio duel!
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => {
                  const socket = getSocket();
                  socket.emit("voice:call:decline", { callerId: incomingCall.callerId });
                  setIncomingCall(null);
                }}
                className="py-2.5 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30 font-bold text-xs hover:bg-rose-500/30 transition-all"
              >
                Decline
              </button>

              <button
                onClick={async () => {
                  const socket = getSocket();
                  socket.emit("voice:call:accept", {
                    callerId: incomingCall.callerId,
                    roomName: incomingCall.roomName,
                  });
                  await handleJoinVoiceChannel(incomingCall.roomName);
                  setIncomingCall(null);
                }}
                className="py-2.5 rounded-xl bg-emerald-500 text-white font-bold text-xs hover:opacity-90 transition-all shadow-glow-emerald"
              >
                Accept & Join
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Community Server Modal */}
      {showCreateServer && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card max-w-md w-full p-6 rounded-2xl border border-surface-border space-y-4 bg-surface-card shadow-2xl">
            <div className="flex items-center justify-between border-b border-surface-border pb-3">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-nexus-cyan" /> Create Developer Community
              </h3>
              <button onClick={() => setShowCreateServer(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateServer} className="space-y-3.5">
              <div>
                <label className="text-[11px] font-bold text-slate-300 uppercase font-mono">Community Name</label>
                <input
                  type="text"
                  required
                  value={newServerName}
                  onChange={(e) => {
                    setNewServerName(e.target.value);
                    if (!newServerSlug) {
                      setNewServerSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, "-"));
                    }
                  }}
                  placeholder="e.g. Distributed Systems Guild"
                  className="w-full mt-1 px-3.5 py-2 rounded-xl bg-background border border-surface-border text-xs text-white focus:outline-none focus:border-nexus-purple"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-300 uppercase font-mono">URL Slug</label>
                <input
                  type="text"
                  required
                  value={newServerSlug}
                  onChange={(e) => setNewServerSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                  placeholder="e.g. distributed-systems"
                  className="w-full mt-1 px-3.5 py-2 rounded-xl bg-background border border-surface-border text-xs text-white font-mono focus:outline-none focus:border-nexus-purple"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-300 uppercase font-mono">Server Icon</label>
                <div className="flex items-center gap-2 mt-1">
                  {["⚡", "🧠", "🎯", "🚀", "💻", "⚔️"].map((emoji) => (
                    <button
                      type="button"
                      key={emoji}
                      onClick={() => setNewServerIcon(emoji)}
                      className={`w-9 h-9 rounded-xl border text-base flex items-center justify-center transition-all ${
                        newServerIcon === emoji
                          ? "bg-nexus-purple/30 border-nexus-purple text-white shadow-glow-purple"
                          : "bg-background border-surface-border hover:bg-surface-hover"
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-300 uppercase font-mono">Description</label>
                <textarea
                  value={newServerDesc}
                  onChange={(e) => setNewServerDesc(e.target.value)}
                  placeholder="What is this community about?"
                  rows={2}
                  className="w-full mt-1 px-3.5 py-2 rounded-xl bg-background border border-surface-border text-xs text-white focus:outline-none focus:border-nexus-purple resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateServer(false)}
                  className="px-4 py-2 rounded-xl bg-surface-card hover:bg-surface-hover text-xs font-bold text-slate-300 border border-surface-border"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-nexus-purple hover:bg-nexus-purpleGlow text-xs font-bold text-white shadow-glow-purple"
                >
                  Create Community
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Channel Modal */}
      {showCreateChannel && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card max-w-sm w-full p-6 rounded-2xl border border-surface-border space-y-4 bg-surface-card shadow-2xl">
            <div className="flex items-center justify-between border-b border-surface-border pb-3">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-nexus-cyan" /> Create New Channel
              </h3>
              <button onClick={() => setShowCreateChannel(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateChannel} className="space-y-3.5">
              <div>
                <label className="text-[11px] font-bold text-slate-300 uppercase font-mono">Channel Name</label>
                <input
                  type="text"
                  required
                  value={newChannelName}
                  onChange={(e) => setNewChannelName(e.target.value.toLowerCase().replace(/\s+/g, "-"))}
                  placeholder="e.g. system-design"
                  className="w-full mt-1 px-3.5 py-2 rounded-xl bg-background border border-surface-border text-xs text-white font-mono focus:outline-none focus:border-nexus-purple"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-300 uppercase font-mono">Channel Type</label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => setNewChannelType("TEXT")}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                      newChannelType === "TEXT"
                        ? "bg-nexus-purple/20 border-nexus-purple text-white shadow-glow-purple"
                        : "bg-background border-surface-border text-slate-400"
                    }`}
                  >
                    <Hash className="w-4 h-4 text-nexus-purpleGlow" /> Text Channel
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewChannelType("VOICE")}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                      newChannelType === "VOICE"
                        ? "bg-emerald-500/20 border-emerald-500 text-white shadow-glow-emerald"
                        : "bg-background border-surface-border text-slate-400"
                    }`}
                  >
                    <Volume2 className="w-4 h-4 text-emerald-400" /> Voice Channel
                  </button>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateChannel(false)}
                  className="px-4 py-2 rounded-xl bg-surface-card hover:bg-surface-hover text-xs font-bold text-slate-300 border border-surface-border"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-nexus-purple hover:bg-nexus-purpleGlow text-xs font-bold text-white shadow-glow-purple"
                >
                  Create Channel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
