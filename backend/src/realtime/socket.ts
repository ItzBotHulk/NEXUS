import { Server as SocketIOServer, Socket } from "socket.io";
import { Server as HttpServer } from "http";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";

const JWT_SECRET = process.env.JWT_SECRET || "nexus_super_secret_jwt_key_32bytes_min_length_12345";

export interface AuthenticatedUser {
  id: string;
  email: string;
  username: string;
  role: string;
}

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
        // Fallback demo user for guest/preview exploration
        const demoUser = await prisma.user.findFirst({
          where: { email: "alex@nexus.dev" },
          include: { profile: true },
        });

        if (demoUser) {
          socket.data.user = {
            id: demoUser.id,
            email: demoUser.email,
            username: demoUser.username,
            role: demoUser.role,
            rating: demoUser.profile?.rating || 1200,
          };
          return next();
        }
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

      // Check for an opponent in similar rating range (within +/- 300 ELO)
      const opponentIdx = matchmakingQueue.findIndex(
        (q) =>
          q.user.id !== user.id &&
          Math.abs(q.rating - user.rating) <= 350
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

        io.to(roomCode).emit("battle:match:found", {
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
          durationSeconds: activeMatch.durationSeconds,
        });
      } else {
        // Enqueue player
        matchmakingQueue.push({
          socketId: socket.id,
          user,
          rating: user.rating,
          difficulty,
          joinedAt: Date.now(),
        });
        socket.emit("battle:queue:waiting", {
          message: "Searching for competitive opponent...",
          queueSize: matchmakingQueue.length,
        });
      }
    });

    // 2. Leave Matchmaking Queue
    socket.on("battle:queue:leave", () => {
      const idx = matchmakingQueue.findIndex((q) => q.user.id === user.id);
      if (idx !== -1) matchmakingQueue.splice(idx, 1);
      socket.emit("battle:queue:left");
    });

    // 3. Create or Join Private Room
    socket.on("battle:room:join", async (data: { roomCode?: string }) => {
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
      }
    });

    // Leave Channel Room
    socket.on("chat:channel:leave", (data: { channelId: string }) => {
      if (data?.channelId) {
        socket.leave(`channel:${data.channelId}`);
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

    // Send Message in Channel
    socket.on(
      "chat:message:send",
      async (data: { channelId: string; content: string }) => {
        try {
          const { channelId, content } = data;
          if (!channelId || !content?.trim()) return;

          // Persist Message in DB
          const savedMessage = await prisma.message.create({
            data: {
              channelId,
              userId: user.id,
              content: content.trim(),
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

          // Broadcast to everyone in channel
          io.to(`channel:${channelId}`).emit("chat:message:new", savedMessage);
        } catch (err) {
          console.error("Chat message error:", err);
        }
      }
    );

    // Disconnect cleanup
    socket.on("disconnect", () => {
      // Remove from queue
      const qIdx = matchmakingQueue.findIndex((q) => q.socketId === socket.id);
      if (qIdx !== -1) matchmakingQueue.splice(qIdx, 1);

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
