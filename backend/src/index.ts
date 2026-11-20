import express from "express";
import http from "http";
import cors from "cors";
import { env } from "./config/env.js";
import { prisma } from "./lib/prisma.js";
import {
  securityHeaders,
  requestLogger,
  apiRateLimiter,
  getCorsOrigin,
} from "./middleware/security.js";

import path from "path";
import authRoutes from "./routes/auth.routes.js";
import companyRoutes from "./routes/company.routes.js";
import problemsRoutes from "./routes/problems.routes.js";
import executionRoutes from "./routes/execution.routes.js";
import leaderboardRoutes from "./routes/leaderboard.routes.js";
import userRoutes from "./routes/user.routes.js";
import communityRoutes from "./routes/community.routes.js";
import voiceRoutes from "./routes/voice.routes.js";
import friendsRoutes from "./routes/friends.routes.js";
import studyPlansRoutes from "./routes/studyPlans.routes.js";
import adminStudyPlansRoutes from "./routes/adminStudyPlans.routes.js";
import { setupSocketServer } from "./realtime/socket.js";

const app = express();
const server = http.createServer(app);
const PORT = env.PORT;

// Security Headers & Request Logging
app.use(securityHeaders);
app.use(requestLogger);

// CORS Lockdown
app.use(
  cors({
    origin: getCorsOrigin,
    credentials: true,
  })
);

app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));
app.use("/uploads", express.static(path.resolve(process.cwd(), "public/uploads")));

// Apply rate limiter to /api/ routes
app.use("/api/", apiRateLimiter);

// Liveness Probe
app.get(["/health", "/api/health"], (_req, res) => {
  res.json({
    status: "healthy",
    database: "connected",
    service: "CodeQuest Core Backend (REST + Socket.io)",
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// Readiness Probe (Deep DB & Environment Check)
app.get("/ready", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    const mem = process.memoryUsage();

    res.json({
      status: "ready",
      database: "connected",
      uptimeSeconds: Math.round(process.uptime()),
      memory: {
        rssMb: Math.round(mem.rss / 1024 / 1024),
        heapUsedMb: Math.round(mem.heapUsed / 1024 / 1024),
      },
      nodeVersion: process.version,
      runnerProvider: env.RUNNER_PROVIDER,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    res.status(503).json({
      status: "not_ready",
      database: "disconnected",
      error: err?.message || "Database connection check failed",
    });
  }
});

// Mount API routes
app.use("/api/auth", authRoutes);
app.use("/api/company", companyRoutes);
app.use("/api/problems", problemsRoutes);
app.use("/api/execution", executionRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/user", userRoutes);
app.use("/api/communities", communityRoutes);
app.use("/api/voice", voiceRoutes);
app.use("/api/friends", friendsRoutes);
app.use("/api/study-plans", studyPlansRoutes);
app.use("/api/admin/study-plans", adminStudyPlansRoutes);

// Initialize Socket.io Realtime Server
const io = setupSocketServer(server);
app.set("io", io);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: "API route not found" });
});

// Render Free Tier Keep-Alive Strategy (prevents spin-down every 14 mins if enabled)
if (env.KEEP_ALIVE && env.SELF_URL) {
  const PING_INTERVAL = 14 * 60 * 1000;
  setInterval(async () => {
    try {
      const pingUrl = `${env.SELF_URL}/health`;
      await fetch(pingUrl);
      console.log(`[Keep-Alive] Pinged ${pingUrl} to prevent instance cold sleep`);
    } catch (err) {
      console.error("[Keep-Alive] Ping failed:", err);
    }
  }, PING_INTERVAL);
}

server.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 CodeQuest Backend server running on port ${PORT}`);
  console.log(`⚡ Liveness: http://localhost:${PORT}/health`);
  console.log(`🔍 Readiness: http://localhost:${PORT}/ready`);
  console.log(`⚔️ Socket.io realtime ready on ws://localhost:${PORT}`);
});

export { app, server, io };
export default app;
