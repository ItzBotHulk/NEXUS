"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { getSocket } from "@/lib/socket";
import { Room, RoomEvent, Track } from "@/lib/livekit-client";

export interface VoiceParticipant {
  id: string;
  username: string;
  avatar?: string;
  isSpeaking: boolean;
  isMuted: boolean;
}

interface VoiceContextType {
  isConnected: boolean;
  isConnecting: boolean;
  channelName: string | null;
  guildName: string | null;
  isMuted: boolean;
  isDeafened: boolean;
  isSpeaking: boolean;
  permissionDenied: boolean;
  error: string | null;
  participants: VoiceParticipant[];
  joinVoiceChannel: (channelName: string, guildName?: string, communitySlug?: string) => Promise<void>;
  leaveVoiceChannel: () => void;
  toggleMute: () => void;
  toggleDeafen: () => void;
}

const VoiceContext = createContext<VoiceContextType | undefined>(undefined);

export function VoiceProvider({ children }: { children: React.ReactNode }) {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [channelName, setChannelName] = useState<string | null>(null);
  const [guildName, setGuildName] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isDeafened, setIsDeafened] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [participants, setParticipants] = useState<VoiceParticipant[]>([]);
  const roomRef = useRef<Room | null>(null);

  const leaveVoiceChannel = useCallback(() => {
    if (roomRef.current) {
      try {
        roomRef.current.disconnect();
      } catch (e) {
        console.error("LiveKit disconnect error:", e);
      }
      roomRef.current = null;
    }

    if (channelName) {
      const socket = getSocket();
      socket.emit("voice:room:leave", { roomName: channelName });
    }

    setIsConnected(false);
    setIsConnecting(false);
    setChannelName(null);
    setGuildName(null);
    setParticipants([]);
    setIsSpeaking(false);
    setError(null);
  }, [channelName]);

  const joinVoiceChannel = async (channel: string, guild: string = "CodeQuest Official", communitySlug?: string) => {
    setIsConnecting(true);
    setError(null);
    setPermissionDenied(false);

    // 1. Request microphone permission
    try {
      if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((t) => t.stop());
      }
    } catch (permErr: any) {
      if (permErr.name === "NotAllowedError" || permErr.name === "PermissionDeniedError") {
        setPermissionDenied(true);
        setError("Microphone permission denied. Enable microphone access in browser settings.");
        setIsConnecting(false);
        return;
      }
    }

    // 2. Fetch authenticated LiveKit token
    try {
      const targetSlug = communitySlug || guild.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const tokenRes = await fetch("/api/voice/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomName: channel,
          roomType: "COMMUNITY_VOICE",
          communitySlug: targetSlug,
        }),
      });

      if (!tokenRes.ok) {
        const data = await tokenRes.json();
        throw new Error(data.error || "Failed to acquire voice token");
      }

      const tokenData = await tokenRes.json();

      // 3. Connect to LiveKit SFU (with graceful fallback to Socket.io signaling)
      try {
        if (typeof window !== "undefined" && tokenData?.url && tokenData?.token) {
          const room = new Room({
            adaptiveStream: true,
            dynacast: true,
          });
          roomRef.current = room;

          room.on(RoomEvent.TrackSubscribed, (track: any) => {
            if (track.kind === Track.Kind.Audio) {
              const element = track.attach();
              document.body.appendChild(element);
            }
          });

          room.on(RoomEvent.TrackUnsubscribed, (track: any) => {
            track.detach().forEach((el: any) => el.remove());
          });

          room.on(RoomEvent.ActiveSpeakersChanged, (speakers: any[]) => {
            const speakerIds = new Set(speakers.map((s: any) => s.identity));
            setParticipants((prev) =>
              prev.map((p) => ({
                ...p,
                isSpeaking: speakerIds.has(p.id),
              }))
            );
          });

          await room.connect(tokenData.url, tokenData.token);
          if (room.localParticipant) {
            await room.localParticipant.setMicrophoneEnabled(!isMuted);
          }
        }
      } catch (lkErr: any) {
        console.warn(
          "[LIVEKIT CLOUD NOTICE]: LiveKit SFU unreachable (" +
            (lkErr?.message || "placeholder cloud URL") +
            "). Operating on Socket.io voice signaling."
        );
      }

      // 4. Connect to Socket.io voice room signaling
      const socket = getSocket();
      socket.emit("voice:room:join", {
        roomName: channel,
        muted: isMuted,
        deafened: isDeafened,
      });

      setIsConnected(true);
      setChannelName(channel);
      setGuildName(guild);
    } catch (err: any) {
      console.error("Voice connect error:", err);
      setError(err?.message || "Failed to connect to voice channel");
    } finally {
      setIsConnecting(false);
    }
  };

  const toggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      if (roomRef.current?.localParticipant) {
        roomRef.current.localParticipant.setMicrophoneEnabled(!next).catch(console.error);
      }
      if (channelName) {
        const socket = getSocket();
        socket.emit("voice:state:update", { roomName: channelName, muted: next, deafened: isDeafened });
      }
      return next;
    });
  };

  const toggleDeafen = () => {
    setIsDeafened((prev) => {
      const next = !prev;
      if (channelName) {
        const socket = getSocket();
        socket.emit("voice:state:update", { roomName: channelName, muted: isMuted, deafened: next });
      }
      return next;
    });
  };

  // Socket listeners for voice events
  useEffect(() => {
    const socket = getSocket();

    const handleParticipants = (data: { roomName: string; participants: any[] }) => {
      if (data.roomName === channelName && Array.isArray(data.participants)) {
        setParticipants(
          data.participants.map((p) => ({
            id: p.id,
            username: p.username,
            avatar: p.avatar,
            isSpeaking: Boolean(p.isSpeaking),
            isMuted: Boolean(p.muted),
          }))
        );
      }
    };

    const handleJoined = (data: { roomName: string; participants: any[] }) => {
      if (data.roomName === channelName && Array.isArray(data.participants)) {
        setParticipants(
          data.participants.map((p) => ({
            id: p.id,
            username: p.username,
            avatar: p.avatar,
            isSpeaking: Boolean(p.isSpeaking),
            isMuted: Boolean(p.muted),
          }))
        );
      }
    };

    const handleSpeakingUpdate = (data: { roomName: string; userId: string; isSpeaking: boolean }) => {
      if (data.roomName === channelName) {
        setParticipants((prev) =>
          prev.map((p) => (p.id === data.userId ? { ...p, isSpeaking: data.isSpeaking } : p))
        );
      }
    };

    const handleStateChanged = (data: { roomName: string; userId: string; muted: boolean; deafened: boolean }) => {
      if (data.roomName === channelName) {
        setParticipants((prev) =>
          prev.map((p) => (p.id === data.userId ? { ...p, isMuted: data.muted } : p))
        );
      }
    };

    socket.on("voice:room:participants", handleParticipants);
    socket.on("voice:room:joined", handleJoined);
    socket.on("voice:speaking:update", handleSpeakingUpdate);
    socket.on("voice:state:changed", handleStateChanged);

    return () => {
      socket.off("voice:room:participants", handleParticipants);
      socket.off("voice:room:joined", handleJoined);
      socket.off("voice:speaking:update", handleSpeakingUpdate);
      socket.off("voice:state:changed", handleStateChanged);
    };
  }, [channelName]);

  // Clean up on tab close or navigation away
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (roomRef.current) {
        try {
          roomRef.current.disconnect();
        } catch {}
      }
      if (channelName) {
        const socket = getSocket();
        socket.emit("voice:room:leave", { roomName: channelName });
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [channelName]);

  return (
    <VoiceContext.Provider
      value={{
        isConnected,
        isConnecting,
        channelName,
        guildName,
        isMuted,
        isDeafened,
        isSpeaking,
        permissionDenied,
        error,
        participants,
        joinVoiceChannel,
        leaveVoiceChannel,
        toggleMute,
        toggleDeafen,
      }}
    >
      {children}
    </VoiceContext.Provider>
  );
}

const defaultVoiceContext: VoiceContextType = {
  isConnected: false,
  isConnecting: false,
  channelName: null,
  guildName: null,
  isMuted: false,
  isDeafened: false,
  isSpeaking: false,
  permissionDenied: false,
  error: null,
  participants: [],
  joinVoiceChannel: async () => {},
  leaveVoiceChannel: () => {},
  toggleMute: () => {},
  toggleDeafen: () => {},
};

export function useVoice(): VoiceContextType {
  const context = useContext(VoiceContext);
  return context || defaultVoiceContext;
}
