import express from "express";
import http from "http";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.routes.js";
import companyRoutes from "./routes/company.routes.js";
import problemsRoutes from "./routes/problems.routes.js";
import executionRoutes from "./routes/execution.routes.js";
import leaderboardRoutes from "./routes/leaderboard.routes.js";
import userRoutes from "./routes/user.routes.js";
import communityRoutes from "./routes/community.routes.js";
import voiceRoutes from "./routes/voice.routes.js";
import friendsRoutes from "./routes/friends.routes.js";
import { setupSocketServer } from "./realtime/socket.js";

dotenv.config();

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

// CORS setup to allow frontend requests (from localhost:3000, Vercel deployments, or all origins)
app.use(
  cors({
    origin: (origin, callback) => {
      callback(null, true);
    },
    credentials: true,
  })
);

app.use(express.json());

// Health Check Endpoint
app.get("/health", (_req, res) => {
  res.json({
    status: "healthy",
    service: "NEXUS Core Backend (REST + Socket.io)",
    timestamp: new Date().toISOString(),
  });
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

// Initialize Socket.io Realtime Server
const io = setupSocketServer(server);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: "API route not found" });
});

server.listen(PORT, () => {
  console.log(`🚀 NEXUS Backend server running on port ${PORT}`);
  console.log(`⚡ Health check: http://localhost:${PORT}/health`);
  console.log(`⚔️ Socket.io realtime ready on ws://localhost:${PORT}`);
});

export { app, server, io };
export default app;
