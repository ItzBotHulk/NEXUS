import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;
let currentSocketToken = "";

export function setSocketToken(token: string) {
  currentSocketToken = token;
  if (socket) {
    socket.auth = { token };
  }
}

export function getSocket(token?: string): Socket {
  const effectiveToken = token || currentSocketToken;
  if (socket && socket.connected) {
    return socket;
  }

  const socketUrl =
    process.env.NEXT_PUBLIC_SOCKET_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000";

  socket = io(socketUrl, {
    auth: {
      token: effectiveToken || "",
    },
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
  });

  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
