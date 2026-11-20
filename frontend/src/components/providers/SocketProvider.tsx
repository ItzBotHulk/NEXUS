"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { getSocket, setSocketToken } from "@/lib/socket";
import { useSession } from "next-auth/react";

export type ConnectionStatus = "connected" | "connecting" | "reconnecting" | "offline" | "waking_up";

interface SocketContextType {
  isConnected: boolean;
  status: ConnectionStatus;
  pingMs: number;
  reconnect: () => void;
}

const SocketContext = createContext<SocketContextType>({
  isConnected: false,
  status: "connecting",
  pingMs: 24,
  reconnect: () => {},
});

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const [status, setStatus] = useState<ConnectionStatus>("connecting");
  const [pingMs, setPingMs] = useState(24);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const reconnect = useCallback(() => {
    setStatus("connecting");
    const socket = getSocket();
    if (!socket.connected) {
      socket.connect();
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function initSocket() {
      if (!session?.user) {
        setStatus("offline");
        const socket = getSocket();
        if (socket.connected) {
          socket.disconnect();
        }
        return;
      }

      setStatus("connecting");
      let token = "";
      try {
        const res = await fetch("/api/auth/socket-token");
        if (res.ok) {
          const data = await res.json();
          token = data.token || "";
        }
      } catch {
        setStatus("offline");
        return;
      }

      if (!token || !active) {
        setStatus("offline");
        return;
      }

      const socket = getSocket(token);
      setSocketToken(token);

      // Probe backend for cold start if not connected within 4 seconds
      const coldStartTimer = setTimeout(async () => {
        if (!socket.connected && active) {
          try {
            const socketUrl =
              process.env.NEXT_PUBLIC_SOCKET_URL ||
              process.env.NEXT_PUBLIC_API_URL ||
              "http://localhost:5001";
            const probe = await fetch(`${socketUrl}/health`, { mode: "cors" });
            if (!probe.ok) {
              setStatus("waking_up");
            }
          } catch {
            setStatus("waking_up");
          }
        }
      }, 4000);

      const handleConnect = () => {
        clearTimeout(coldStartTimer);
        setStatus("connected");
      };

      const handleDisconnect = (reason: string) => {
        if (reason === "io server disconnect") {
          setStatus("offline");
        } else {
          setStatus("reconnecting");
        }
      };

      const handleConnectError = () => {
        setStatus((prev) => (prev === "waking_up" ? "waking_up" : "reconnecting"));
      };

      socket.on("connect", handleConnect);
      socket.on("disconnect", handleDisconnect);
      socket.on("connect_error", handleConnectError);

      if (socket.connected) {
        clearTimeout(coldStartTimer);
        setStatus("connected");
      }

      return () => {
        clearTimeout(coldStartTimer);
        socket.off("connect", handleConnect);
        socket.off("disconnect", handleDisconnect);
        socket.off("connect_error", handleConnectError);
      };
    }

    initSocket();

    const currentReconnectTimeout = reconnectTimeoutRef.current;
    return () => {
      active = false;
      if (currentReconnectTimeout) clearTimeout(currentReconnectTimeout);
    };
  }, [session]);

  const isConnected = status === "connected";

  return (
    <SocketContext.Provider value={{ isConnected, status, pingMs, reconnect }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useNexusSocket() {
  return useContext(SocketContext);
}
