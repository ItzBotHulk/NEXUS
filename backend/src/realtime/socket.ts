import { Server as SocketIOServer, Socket } from "socket.io";
import { Server as HttpServer } from "http";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { cleanProfanity, isSpamming } from "../routes/community.routes.js";

const JWT_SECRET = process.env.JWT_SECRET || "nexus_super_secret_jwt_key_32bytes_min_length_12345";

export interface AuthenticatedUser {
  id: string;
  email: string;
  username: string;
  role: string;
  rating?: number;
}

// Voice Room Participants State
interface VoiceParticipant {
  id: string;
  username: string;
  socketId: string;
  muted: boolean;
  deafened: boolean;
  isSpeaking: boolean;
}
const voiceRooms = new Map<string, Map<string, VoiceParticipant>>();

// In-memory Reaction State: messageId -> { emoji: [userId] }
const messageReactions = new Map<string, Record<string, string[]>>();

// In-memory battle queue
interface QueueEntry {
  socketId: string;
  user: AuthenticatedUser;
  rating: number;
  difficulty: string;
  joinedAt: number;
}

const matchmakingQueue: QueueEntry[] = [];

// Active battle rooms state
interface ActiveBattle {
  roomCode: string;
  battleId: string;
  problem: {
    id: string;
    title: string;
    slug: string;
    difficulty: string;
    description: string;
    starterCode: any;
    testCases: any[];
  };
  durationSeconds: number;
  remainingSeconds: number;
  players: Record<
    string,
    {
      user: AuthenticatedUser;
      socketId: string;
      rating: number;
      isReady: boolean;
      score: number;
      passCount: number;
      totalCount: number;
      solved: boolean;
      solvedAt?: number;
      forfeit?: boolean;
    }
  >;
  status: "WAITING" | "STARTING" | "IN_PROGRESS" | "ENDED";
  timerInterval?: NodeJS.Timeout;
}

const activeBattles = new Map<string, ActiveBattle>();
const privateWaitingRooms = new Map<string, { socketId: string; user: any; difficulty: string; createdAt: number }>();
const queueBotTimers = new Map<string, NodeJS.Timeout>();

// Online users presence
const onlineUsers = new Map<string, Set<string>>(); // userId -> Set of socketIds

export function setupSocketServer(httpServer: HttpServer): SocketIOServer {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
      credentials: true,
    },
    transports: ["websocket", "polling"],
  });

  // Handshake Authentication Middleware
  io.use(async (socket: Socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.replace(/^Bearer\s+/i, "");

      if (!token) {
        return next(new Error("Authentication token required"));
      }

      const decoded = jwt.verify(token, JWT_SECRET) as any;
      if (!decoded?.id) {
        return next(new Error("Invalid authentication token"));
      }

      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
        include: { profile: true },
      });

      if (!user) {
        return next(new Error("User account not found"));
      }

      socket.data.user = {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        rating: user.profile?.rating || 1200,
      };

      next();
    } catch (err) {
      console.error("Socket auth error:", err);
      next(new Error("Socket authentication failed"));
    }
  });

  io.on("connection", (socket: Socket) => {
    const user = socket.data.user as AuthenticatedUser & { rating: number };
    if (!user) return;

    // Track online presence
    if (!onlineUsers.has(user.id)) {
      onlineUsers.set(user.id, new Set());
    }
    onlineUsers.get(user.id)!.add(socket.id);
    io.emit("presence:update", { userId: user.id, online: true });

    // -------------------------------------------------------------------------
    // BATTLE ARENA REALTIME EVENTS
    // -------------------------------------------------------------------------

    // 1. Join Matchmaking Queue
    socket.on("battle:queue:join", async (data: { difficulty?: string }) => {
      const difficulty = data?.difficulty?.toUpperCase() || "EASY";

      // Remove from queue if already waiting
      const existingIdx = matchmakingQueue.findIndex((q) => q.user.id === user.id);
      if (existingIdx !== -1) matchmakingQueue.splice(existingIdx, 1);

      // Check for an opponent in similar rating range (within +/- 300 ELO) and same difficulty
      const opponentIdx = matchmakingQueue.findIndex(
        (q) =>
          q.user.id !== user.id &&
          q.difficulty === difficulty &&
          Math.abs(q.rating - user.rating) <= 350 &&
          io.sockets.sockets.get(q.socketId)?.connected
      );

      if (opponentIdx !== -1) {
        // MATCH FOUND!
        const opponent = matchmakingQueue.splice(opponentIdx, 1)[0];
        const roomCode = `BATTLE-${Math.floor(1000 + Math.random() * 9000)}`;

        // Pick a problem from DB matching difficulty
        let problem = await prisma.problem.findFirst({
          where: { difficulty },
          include: { testCases: true },
        });

        if (!problem) {
          problem = await prisma.problem.findFirst({
            include: { testCases: true },
          });
        }

        if (!problem) {
          socket.emit("battle:error", { message: "No problems available for match." });
          return;
        }

        // Create Battle record in DB
        const battleRecord = await prisma.battle.create({
          data: {
            roomCode,
            title: `1v1 Duel: ${problem.title}`,
            mode: "ONE_VS_ONE",
            status: "IN_PROGRESS",
            difficulty: problem.difficulty,
            timerMinutes: 15,
            hostId: user.id,
            problemId: problem.id,
            participants: {
              create: [
                { userId: user.id, ready: true },
                { userId: opponent.user.id, ready: true },
              ],
            },
          },
        });

        let starterCodeObj = {};
        try {
          starterCodeObj = JSON.parse(problem.starterCode);
        } catch {
          starterCodeObj = {};
        }

        const activeMatch: ActiveBattle = {
          roomCode,
          battleId: battleRecord.id,
          problem: {
            id: problem.id,
            title: problem.title,
            slug: problem.slug,
            difficulty: problem.difficulty,
            description: problem.description,
            starterCode: starterCodeObj,
            testCases: problem.testCases,
          },
          durationSeconds: 15 * 60,
          remainingSeconds: 15 * 60,
          status: "IN_PROGRESS",
          players: {
            [user.id]: {
              user,
              socketId: socket.id,
              rating: user.rating,
              isReady: true,
              score: 0,
              passCount: 0,
              totalCount: problem.testCases.length,
              solved: false,
            },
            [opponent.user.id]: {
              user: opponent.user,
              socketId: opponent.socketId,
              rating: opponent.rating,
              isReady: true,
              score: 0,
              passCount: 0,
              totalCount: problem.testCases.length,
              solved: false,
            },
          },
        };

        activeBattles.set(roomCode, activeMatch);

        // Join sockets to battle room
        socket.join(roomCode);
        const opponentSocket = io.sockets.sockets.get(opponent.socketId);
        if (opponentSocket) opponentSocket.join(roomCode);

        // Start server-authoritative countdown ticker
        activeMatch.timerInterval = setInterval(() => {
          activeMatch.remainingSeconds -= 1;
          io.to(roomCode).emit("battle:timer:tick", {
            remainingSeconds: activeMatch.remainingSeconds,
          });

          if (activeMatch.remainingSeconds <= 0) {
            handleBattleTimeout(roomCode, io);
          }
        }, 1000);

        const matchPayload = {
          roomCode,
          battleId: battleRecord.id,
          problem: activeMatch.problem,
          players: Object.values(activeMatch.players).map((p) => ({
            id: p.user.id,
            username: p.user.username,
            rating: p.rating,
            passCount: 0,
            totalCount: activeMatch.problem.testCases.length,
            solved: false,
          })),
          player1: {
            id: user.id,
            username: user.username,
            rating: user.rating,
          },
          player2: {
            id: opponent.user.id,
            username: opponent.user.username,
            rating: opponent.rating,
          },
          durationSeconds: activeMatch.durationSeconds,
        };

        socket.emit("battle:match:found", matchPayload);
        socket.emit("battle:matched", matchPayload);
        if (opponentSocket) {
          opponentSocket.emit("battle:match:found", matchPayload);
          opponentSocket.emit("battle:matched", matchPayload);
        }
        io.to(roomCode).emit("battle:match:found", matchPayload);
        io.to(roomCode).emit("battle:matched", matchPayload);
      } else {
        // Enqueue player
        const userRating = user.rating || 1200;
        matchmakingQueue.push({
          socketId: socket.id,
          user,
          rating: userRating,
          difficulty,
          joinedAt: Date.now(),
        });
        socket.emit("battle:queue:waiting", {
          message: "Searching for competitive opponent...",
          queueSize: matchmakingQueue.length,
        });

        // 12s Bot matchmaker fallback
        const botTimer = setTimeout(async () => {
          const idx = matchmakingQueue.findIndex((q) => q.socketId === socket.id);
          if (idx === -1) return;
          matchmakingQueue.splice(idx, 1);
          queueBotTimers.delete(socket.id);

          let problem = await prisma.problem.findFirst({
            where: { difficulty },
            include: { testCases: true },
          });
          if (!problem) {
            problem = await prisma.problem.findFirst({ include: { testCases: true } });
          }
          if (!problem) return;

          const botRoomCode = `BOT-${Math.floor(1000 + Math.random() * 9000)}`;
          socket.join(botRoomCode);

          const botRating = Math.max(1000, (user.rating || 1200) - 20);
          const botUser: AuthenticatedUser = {
            id: `bot_nexus_${Date.now()}`,
            username: "CodeQuest_Bot",
            email: "bot@codequest.dev",
            role: "USER",
            rating: botRating,
          };

          let starterCodeObj: Record<string, string> = {};
          try {
            starterCodeObj = problem.starterCode ? JSON.parse(problem.starterCode) : {};
          } catch {
            starterCodeObj = {};
          }

          const battleRecord = await prisma.battle.create({
            data: {
              roomCode: botRoomCode,
              title: `1v1 Practice Bot Duel: ${problem.title}`,
              hostId: user.id,
              problemId: problem.id,
              status: "IN_PROGRESS",
              difficulty: problem.difficulty,
              timerMinutes: 15,
              participants: {
                create: [
                  { userId: user.id, ready: true, score: 0 },
                ],
              },
            },
          });

          const activeMatch: ActiveBattle = {
            roomCode: botRoomCode,
            battleId: battleRecord.id,
            problem: {
              id: problem.id,
              title: problem.title,
              slug: problem.slug,
              difficulty: problem.difficulty,
              description: problem.description,
              starterCode: starterCodeObj,
              testCases: problem.testCases,
            },
            durationSeconds: 15 * 60,
            remainingSeconds: 15 * 60,
            status: "IN_PROGRESS",
            players: {
              [user.id]: {
                user,
                socketId: socket.id,
                rating: user.rating || 1200,
                isReady: true,
                score: 0,
                passCount: 0,
                totalCount: problem.testCases.length,
                solved: false,
              },
              [botUser.id]: {
                user: botUser,
                socketId: "bot_socket",
                rating: botRating,
                isReady: true,
                score: 0,
                passCount: 0,
                totalCount: problem.testCases.length,
                solved: false,
              },
            },
          };

          activeBattles.set(botRoomCode, activeMatch);

          const matchPayload = {
            roomCode: botRoomCode,
            battleId: battleRecord.id,
            problem: activeMatch.problem,
            players: Object.values(activeMatch.players).map((p) => ({
              id: p.user.id,
              username: p.user.username,
              rating: p.rating,
              passCount: 0,
              totalCount: activeMatch.problem.testCases.length,
              solved: false,
            })),
            player1: {
              id: user.id,
              username: user.username,
              rating: user.rating || 1200,
            },
            player2: botUser,
            durationSeconds: activeMatch.durationSeconds,
          };

          socket.emit("battle:match:found", matchPayload);
          socket.emit("battle:matched", matchPayload);
        }, 12000);

        queueBotTimers.set(socket.id, botTimer);
      }
    });

    // 2. Leave Matchmaking Queue
    socket.on("battle:queue:leave", () => {
      const idx = matchmakingQueue.findIndex((q) => q.user.id === user.id);
      if (idx !== -1) matchmakingQueue.splice(idx, 1);
      const timer = queueBotTimers.get(socket.id);
      if (timer) {
        clearTimeout(timer);
        queueBotTimers.delete(socket.id);
      }
      socket.emit("battle:queue:left");
    });

    // 3. Create or Join Private Room
    socket.on("battle:room:join", async (data: { roomCode?: string; difficulty?: string }) => {
      const roomCode = data?.roomCode?.trim().toUpperCase();
      if (!roomCode) return;

      socket.join(roomCode);
      const match = activeBattles.get(roomCode);

      if (match) {
        // Update socket ID if reconnected
        if (match.players[user.id]) {
          match.players[user.id].socketId = socket.id;
        }

        socket.emit("battle:state", {
          roomCode,
          battleId: match.battleId,
          problem: match.problem,
          remainingSeconds: match.remainingSeconds,
          players: Object.values(match.players).map((p) => ({
            id: p.user.id,
            username: p.user.username,
            rating: p.rating,
            passCount: p.passCount,
            totalCount: p.totalCount,
            solved: p.solved,
          })),
          status: match.status,
        });
        return;
      }

      // Check if a host is already waiting in this private room
      const waitingHost = privateWaitingRooms.get(roomCode);
      if (waitingHost && waitingHost.user.id !== user.id) {
        privateWaitingRooms.delete(roomCode);
        const hostSocket = io.sockets.sockets.get(waitingHost.socketId);
        if (hostSocket) hostSocket.join(roomCode);

        let problem = await prisma.problem.findFirst({
          where: { difficulty: waitingHost.difficulty || "EASY" },
          include: { testCases: true },
        });
        if (!problem) {
          problem = await prisma.problem.findFirst({ include: { testCases: true } });
        }
        if (!problem) return;

        let starterCodeObj: Record<string, string> = {};
        try {
          starterCodeObj = problem.starterCode ? JSON.parse(problem.starterCode) : {};
        } catch {
          starterCodeObj = {};
        }

        const battleRecord = await prisma.battle.create({
          data: {
            roomCode,
            title: `1v1 Private Duel: ${problem.title}`,
            hostId: waitingHost.user.id,
            problemId: problem.id,
            status: "IN_PROGRESS",
            difficulty: problem.difficulty,
            timerMinutes: 15,
            participants: {
              create: [
                { userId: waitingHost.user.id, ready: true, score: 0 },
                { userId: user.id, ready: true, score: 0 },
              ],
            },
          },
        });

        const activeMatch: ActiveBattle = {
          roomCode,
          battleId: battleRecord.id,
          problem: {
            id: problem.id,
            title: problem.title,
            slug: problem.slug,
            difficulty: problem.difficulty,
            description: problem.description,
            starterCode: starterCodeObj,
            testCases: problem.testCases,
          },
          durationSeconds: 15 * 60,
          remainingSeconds: 15 * 60,
          status: "IN_PROGRESS",
          players: {
            [waitingHost.user.id]: {
              user: waitingHost.user,
              socketId: waitingHost.socketId,
              rating: waitingHost.user.rating || 1200,
              isReady: true,
              score: 0,
              passCount: 0,
              totalCount: problem.testCases.length,
              solved: false,
            },
            [user.id]: {
              user,
              socketId: socket.id,
              rating: user.rating || 1200,
              isReady: true,
              score: 0,
              passCount: 0,
              totalCount: problem.testCases.length,
              solved: false,
            },
          },
        };

        activeBattles.set(roomCode, activeMatch);

        activeMatch.timerInterval = setInterval(() => {
          activeMatch.remainingSeconds -= 1;
          io.to(roomCode).emit("battle:timer:tick", {
            remainingSeconds: activeMatch.remainingSeconds,
          });

          if (activeMatch.remainingSeconds <= 0) {
            handleBattleTimeout(roomCode, io);
          }
        }, 1000);

        const matchPayload = {
          roomCode,
          battleId: battleRecord.id,
          problem: activeMatch.problem,
          players: Object.values(activeMatch.players).map((p) => ({
            id: p.user.id,
            username: p.user.username,
            rating: p.rating,
            passCount: 0,
            totalCount: activeMatch.problem.testCases.length,
            solved: false,
          })),
          player1: {
            id: waitingHost.user.id,
            username: waitingHost.user.username,
            rating: waitingHost.user.rating || 1200,
          },
          player2: {
            id: user.id,
            username: user.username,
            rating: user.rating || 1200,
          },
          durationSeconds: activeMatch.durationSeconds,
        };

        socket.emit("battle:match:found", matchPayload);
        socket.emit("battle:matched", matchPayload);
        if (hostSocket) {
          hostSocket.emit("battle:match:found", matchPayload);
          hostSocket.emit("battle:matched", matchPayload);
        }
        io.to(roomCode).emit("battle:match:found", matchPayload);
        io.to(roomCode).emit("battle:matched", matchPayload);
      } else {
        privateWaitingRooms.set(roomCode, {
          socketId: socket.id,
          user,
          difficulty: data.difficulty || "EASY",
          createdAt: Date.now(),
        });
        socket.emit("battle:room:waiting", {
          roomCode,
          message: "Waiting for opponent to join private duel...",
        });
      }
    });

    // 4. Opponent Activity Telemetry (Typing indicator & test pass updates)
    socket.on(
      "battle:progress",
      (data: { roomCode: string; passCount: number; totalCount: number; isTyping?: boolean }) => {
        const { roomCode, passCount, totalCount, isTyping } = data;
        const match = activeBattles.get(roomCode);
        if (!match || !match.players[user.id]) return;

        match.players[user.id].passCount = passCount;
        match.players[user.id].totalCount = totalCount;

        // Broadcast to other player in room (excluding code!)
        socket.to(roomCode).emit("battle:opponent:progress", {
          userId: user.id,
          username: user.username,
          passCount,
          totalCount,
          isTyping: Boolean(isTyping),
        });
      }
    );

    // 5. Submit Problem in Battle
    socket.on("battle:solution:submit", async (data: { roomCode: string; solved: boolean }) => {
      const { roomCode, solved } = data;
      const match = activeBattles.get(roomCode);
      if (!match || match.status !== "IN_PROGRESS") return;

      const player = match.players[user.id];
      if (!player) return;

      if (solved && !player.solved) {
        player.solved = true;
        player.solvedAt = Date.now();
        player.passCount = match.problem.testCases.length;

        // First player to solve wins!
        await settleBattle(match, user.id, io);
      }
    });

    // 6. Forfeit match
    socket.on("battle:forfeit", async (data: { roomCode: string }) => {
      const { roomCode } = data;
      const match = activeBattles.get(roomCode);
      if (!match || match.status !== "IN_PROGRESS") return;

      // Find the other player
      const opponentId = Object.keys(match.players).find((id) => id !== user.id);
      if (opponentId) {
        match.players[user.id].forfeit = true;
        await settleBattle(match, opponentId, io);
      }
    });

    // -------------------------------------------------------------------------
    // COMMUNITY & GROUP CHAT REALTIME EVENTS
    // -------------------------------------------------------------------------

    // Join Channel Room
    socket.on("chat:channel:join", (data: { channelId: string }) => {
      if (data?.channelId) {
        socket.join(`channel:${data.channelId}`);
        socket.emit("chat:channel:joined", { channelId: data.channelId });
      }
    });

    // Leave Channel Room
    socket.on("chat:channel:leave", (data: { channelId: string }) => {
      if (data?.channelId) {
        socket.leave(`channel:${data.channelId}`);
        socket.emit("chat:channel:left", { channelId: data.channelId });
      }
    });

    // Typing in Channel
    socket.on("chat:typing", (data: { channelId: string; isTyping: boolean }) => {
      if (data?.channelId) {
        socket.to(`channel:${data.channelId}`).emit("chat:typing:update", {
          channelId: data.channelId,
          userId: user.id,
          username: user.username,
          isTyping: data.isTyping,
        });
      }
    });

    // Send Message in Channel with spam limit, profanity filter, and mention alerts
    socket.on(
      "chat:message:send",
      async (data: { channelId: string; content: string; replyTo?: { id: string; username: string; text: string } }) => {
        try {
          const { channelId, content, replyTo } = data;
          if (!channelId || !content?.trim()) return;

          // Spam rate limit
          if (isSpamming(user.id)) {
            socket.emit("chat:error", { message: "Slow down! You are sending messages too quickly." });
            return;
          }

          // Anti-cheat: Block chat during active proctored contest
          const activeContestParticipant = await prisma.challengeParticipant.findFirst({
            where: {
              userId: user.id,
              status: "IN_PROGRESS",
              challenge: {
                status: "ACTIVE",
              },
            },
          });
          if (activeContestParticipant) {
            socket.emit("chat:error", { message: "Chat disabled during proctored contest" });
            return;
          }

          // Profanity cleaning
          const cleanedContent = cleanProfanity(content.trim());

          // Persist Message in DB
          const savedMessage = await prisma.message.create({
            data: {
              channelId,
              userId: user.id,
              content: cleanedContent,
            },
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                  image: true,
                  role: true,
                  profile: {
                    select: { currentRank: true, rating: true },
                  },
                },
              },
            },
          });

          // Detect @username mentions and trigger notifications
          const mentionMatches = cleanedContent.match(/@([a-zA-Z0-9_-]+)/g);
          if (mentionMatches) {
            const mentionedUsernames = Array.from(new Set(mentionMatches.map((m) => m.slice(1))));
            for (const targetName of mentionedUsernames) {
              if (targetName.toLowerCase() !== user.username.toLowerCase()) {
                const targetUser = await prisma.user.findUnique({
                  where: { username: targetName },
                });
                if (targetUser) {
                  await prisma.notification.create({
                    data: {
                      userId: targetUser.id,
                      title: "Mentioned in Chat",
                      message: `${user.username} mentioned you: "${cleanedContent.slice(0, 60)}"`,
                      link: "/communities",
                      type: "INFO",
                    },
                  });
                }
              }
            }
          }

          // Acknowledge sender
          socket.emit("chat:message:sent", {
            clientTempId: (data as any).clientTempId,
            messageId: savedMessage.id,
          });

          // Broadcast to everyone in channel
          io.to(`channel:${channelId}`).emit("chat:message:new", {
            ...savedMessage,
            clientTempId: (data as any).clientTempId,
            replyTo: replyTo || null,
          });
        } catch (err) {
          console.error("Chat message error:", err);
        }
      }
    );

    // Edit message
    socket.on("chat:message:edit", async (data: { messageId: string; channelId: string; content: string }) => {
      try {
        const { messageId, channelId, content } = data;
        if (!messageId || !content?.trim()) return;

        const msg = await prisma.message.findUnique({ where: { id: messageId } });
        if (!msg) return;

        // Author or admin can edit
        if (msg.userId !== user.id && user.role !== "ADMIN") {
          return;
        }

        const cleaned = cleanProfanity(content.trim());
        const updated = await prisma.message.update({
          where: { id: messageId },
          data: { content: cleaned },
        });

        io.to(`channel:${channelId}`).emit("chat:message:updated", {
          id: messageId,
          channelId,
          content: updated.content,
        });
      } catch (err) {
        console.error("Error editing message:", err);
      }
    });

    // Delete message
    socket.on("chat:message:delete", async (data: { messageId: string; channelId: string }) => {
      try {
        const { messageId, channelId } = data;
        if (!messageId) return;

        const msg = await prisma.message.findUnique({ where: { id: messageId } });
        if (!msg) return;

        // Author or admin can delete
        if (msg.userId !== user.id && user.role !== "ADMIN") {
          return;
        }

        await prisma.message.delete({ where: { id: messageId } });

        io.to(`channel:${channelId}`).emit("chat:message:deleted", {
          messageId,
          channelId,
        });
      } catch (err) {
        console.error("Error deleting message:", err);
      }
    });

    // Reaction Toggle
    socket.on("chat:reaction:toggle", (data: { messageId: string; channelId: string; emoji: string }) => {
      try {
        const { messageId, channelId, emoji } = data;
        if (!messageId || !emoji) return;

        if (!messageReactions.has(messageId)) {
          messageReactions.set(messageId, {});
        }
        const reactions = messageReactions.get(messageId)!;
        if (!reactions[emoji]) {
          reactions[emoji] = [];
        }

        const existingIdx = reactions[emoji].indexOf(user.username);
        if (existingIdx !== -1) {
          reactions[emoji].splice(existingIdx, 1);
        } else {
          reactions[emoji].push(user.username);
        }

        io.to(`channel:${channelId}`).emit("chat:reaction:updated", {
          messageId,
          channelId,
          reactions,
        });
      } catch (err) {
        console.error("Error toggling reaction:", err);
      }
    });

    // -------------------------------------------------------------------------
    // Phase 7: Voice Calling & Signaling
    // -------------------------------------------------------------------------
    // Join a Voice Room
    socket.on("voice:room:join", (data: { roomName: string; muted?: boolean; deafened?: boolean }) => {
      try {
        const { roomName, muted = false, deafened = false } = data;
        if (!roomName) return;

        socket.join(`voice:${roomName}`);

        if (!voiceRooms.has(roomName)) {
          voiceRooms.set(roomName, new Map());
        }

        const roomMap = voiceRooms.get(roomName)!;
        roomMap.set(user.id, {
          id: user.id,
          username: user.username,
          socketId: socket.id,
          muted,
          deafened,
          isSpeaking: false,
        });

        // Broadcast current participants in room
        const participants = Array.from(roomMap.values());
        socket.emit("voice:room:joined", {
          roomName,
          participants,
        });
        io.to(`voice:${roomName}`).emit("voice:room:participants", {
          roomName,
          participants,
        });
      } catch (err) {
        console.error("Voice room join error:", err);
      }
    });

    // Leave a Voice Room
    socket.on("voice:room:leave", (data: { roomName: string }) => {
      try {
        const { roomName } = data;
        if (!roomName || !voiceRooms.has(roomName)) return;

        socket.leave(`voice:${roomName}`);
        const roomMap = voiceRooms.get(roomName)!;
        roomMap.delete(user.id);

        const participants = Array.from(roomMap.values());
        io.to(`voice:${roomName}`).emit("voice:room:participants", {
          roomName,
          participants,
        });
      } catch (err) {
        console.error("Voice room leave error:", err);
      }
    });

    // Speaking Indicator
    socket.on("voice:speaking", (data: { roomName: string; isSpeaking: boolean }) => {
      try {
        const { roomName, isSpeaking } = data;
        if (!roomName || !voiceRooms.has(roomName)) return;

        const roomMap = voiceRooms.get(roomName)!;
        const participant = roomMap.get(user.id);
        if (participant) {
          participant.isSpeaking = isSpeaking;
          socket.to(`voice:${roomName}`).emit("voice:speaking:update", {
            roomName,
            userId: user.id,
            username: user.username,
            isSpeaking,
          });
        }
      } catch (err) {
        console.error("Voice speaking error:", err);
      }
    });

    // Voice State Update (Mute/Deafen)
    socket.on("voice:state:update", (data: { roomName: string; muted: boolean; deafened: boolean }) => {
      try {
        const { roomName, muted, deafened } = data;
        if (!roomName || !voiceRooms.has(roomName)) return;

        const roomMap = voiceRooms.get(roomName)!;
        const participant = roomMap.get(user.id);
        if (participant) {
          participant.muted = muted;
          participant.deafened = deafened;
          socket.to(`voice:${roomName}`).emit("voice:state:changed", {
            roomName,
            userId: user.id,
            muted,
            deafened,
          });
        }
      } catch (err) {
        console.error("Voice state error:", err);
      }
    });

    // Direct Friend Voice Call Signaling
    socket.on("voice:call:start", (data: { recipientId: string; roomName: string }) => {
      try {
        const { recipientId, roomName } = data;
        const recipientSockets = onlineUsers.get(recipientId);
        if (recipientSockets) {
          for (const sId of recipientSockets) {
            io.to(sId).emit("voice:call:incoming", {
              callerId: user.id,
              callerUsername: user.username,
              roomName,
            });
          }
        }
      } catch (err) {
        console.error("Call start error:", err);
      }
    });

    socket.on("voice:call:accept", (data: { callerId: string; roomName: string }) => {
      try {
        const { callerId, roomName } = data;
        const callerSockets = onlineUsers.get(callerId);
        if (callerSockets) {
          for (const sId of callerSockets) {
            io.to(sId).emit("voice:call:accepted", {
              recipientId: user.id,
              recipientUsername: user.username,
              roomName,
            });
          }
        }
      } catch (err) {
        console.error("Call accept error:", err);
      }
    });

    socket.on("voice:call:decline", (data: { callerId: string }) => {
      try {
        const { callerId } = data;
        const callerSockets = onlineUsers.get(callerId);
        if (callerSockets) {
          for (const sId of callerSockets) {
            io.to(sId).emit("voice:call:declined", {
              recipientId: user.id,
              recipientUsername: user.username,
            });
          }
        }
      } catch (err) {
        console.error("Call decline error:", err);
      }
    });

    socket.on("voice:call:end", (data: { roomName: string; counterpartId?: string }) => {
      try {
        const { roomName, counterpartId } = data;
        io.to(`voice:${roomName}`).emit("voice:call:ended", { roomName });
        if (counterpartId) {
          const cpSockets = onlineUsers.get(counterpartId);
          if (cpSockets) {
            for (const sId of cpSockets) {
              io.to(sId).emit("voice:call:ended", { roomName });
            }
          }
        }
      } catch (err) {
        console.error("Call end error:", err);
      }
    });

    // Disconnect cleanup
    socket.on("disconnect", () => {
      // Remove from matchmaking queue
      const qIdx = matchmakingQueue.findIndex((q) => q.socketId === socket.id);
      if (qIdx !== -1) matchmakingQueue.splice(qIdx, 1);
      const timer = queueBotTimers.get(socket.id);
      if (timer) {
        clearTimeout(timer);
        queueBotTimers.delete(socket.id);
      }

      // Cleanup voice rooms
      for (const [roomName, roomMap] of voiceRooms.entries()) {
        if (roomMap.has(user.id) && roomMap.get(user.id)?.socketId === socket.id) {
          roomMap.delete(user.id);
          const participants = Array.from(roomMap.values());
          io.to(`voice:${roomName}`).emit("voice:room:participants", {
            roomName,
            participants,
          });
        }
      }

      // Presence tracking
      if (onlineUsers.has(user.id)) {
        onlineUsers.get(user.id)!.delete(socket.id);
        if (onlineUsers.get(user.id)!.size === 0) {
          onlineUsers.delete(user.id);
          io.emit("presence:update", { userId: user.id, online: false });
        }
      }
    });
  });

  return io;
}

// ---------------------------------------------------------------------------
// Match Settlement & Elo Calculation (Server-Authoritative)
// ---------------------------------------------------------------------------
async function settleBattle(match: ActiveBattle, winnerId: string, io: SocketIOServer) {
  if (match.status === "ENDED") return;
  match.status = "ENDED";

  if (match.timerInterval) clearInterval(match.timerInterval);

  const playerIds = Object.keys(match.players);
  if (playerIds.length < 2) return;

  const winnerPlayer = match.players[winnerId];
  const loserId = playerIds.find((id) => id !== winnerId)!;
  const loserPlayer = match.players[loserId];

  // Elo Rating calculation
  const Rw = winnerPlayer.rating;
  const Rl = loserPlayer.rating;
  const K = 32;

  const Ew = 1 / (1 + Math.pow(10, (Rl - Rw) / 400));
  const El = 1 / (1 + Math.pow(10, (Rw - Rl) / 400));

  const deltaWinner = Math.round(K * (1 - Ew));
  const deltaLoser = Math.round(K * (0 - El)); // will be negative

  const newWinnerRating = Math.max(1000, Rw + deltaWinner);
  const newLoserRating = Math.max(1000, Rl + deltaLoser);

  try {
    // Transaction to update database records
    await prisma.$transaction([
      // 1. Update Battle Record
      prisma.battle.update({
        where: { id: match.battleId },
        data: {
          status: "COMPLETED",
          endedAt: new Date(),
        },
      }),

      // 2. Update Winner Profile
      prisma.profile.update({
        where: { userId: winnerId },
        data: {
          rating: newWinnerRating,
          battlesPlayed: { increment: 1 },
          battlesWon: { increment: 1 },
          xp: { increment: 150 }, // +150 XP for winning
        },
      }),

      // 3. Update Loser Profile
      prisma.profile.update({
        where: { userId: loserId },
        data: {
          rating: newLoserRating,
          battlesPlayed: { increment: 1 },
          xp: { increment: 25 }, // participation XP
        },
      }),

      // 4. Rating History for Winner
      prisma.ratingHistory.create({
        data: {
          userId: winnerId,
          battleId: match.battleId,
          oldRating: Rw,
          newRating: newWinnerRating,
          ratingChange: deltaWinner,
        },
      }),

      // 5. Rating History for Loser
      prisma.ratingHistory.create({
        data: {
          userId: loserId,
          battleId: match.battleId,
          oldRating: Rl,
          newRating: newLoserRating,
          ratingChange: deltaLoser,
        },
      }),
    ]);
  } catch (err) {
    console.error("Battle settlement error:", err);
  }

  io.to(match.roomCode).emit("battle:match:ended", {
    winnerId,
    winnerUsername: winnerPlayer.user.username,
    eloChange: {
      [winnerId]: {
        oldRating: Rw,
        newRating: newWinnerRating,
        delta: deltaWinner,
      },
      [loserId]: {
        oldRating: Rl,
        newRating: newLoserRating,
        delta: deltaLoser,
      },
    },
    message: `${winnerPlayer.user.username} won the competitive battle!`,
  });
}

function handleBattleTimeout(roomCode: string, io: SocketIOServer) {
  const match = activeBattles.get(roomCode);
  if (!match || match.status === "ENDED") return;

  // Decide winner by passCount or draw
  const players = Object.values(match.players);
  if (players.length >= 2) {
    const p1 = players[0];
    const p2 = players[1];

    let winnerId = p1.user.id;
    if (p2.passCount > p1.passCount) {
      winnerId = p2.user.id;
    }
    settleBattle(match, winnerId, io);
  }
}
