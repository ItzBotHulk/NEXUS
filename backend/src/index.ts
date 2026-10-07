import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.routes.js";
import companyRoutes from "./routes/company.routes.js";
import problemsRoutes from "./routes/problems.routes.js";
import executionRoutes from "./routes/execution.routes.js";
import leaderboardRoutes from "./routes/leaderboard.routes.js";
import userRoutes from "./routes/user.routes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS setup to allow frontend requests (from localhost:3000, Vercel deployments, or all origins)
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow all origins in dev or matching client domains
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
    service: "NEXUS Core Backend",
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

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: "API route not found" });
});

app.listen(PORT, () => {
  console.log(`🚀 NEXUS Backend API server running on port ${PORT}`);
  console.log(`⚡ Health check: http://localhost:${PORT}/health`);
});

export default app;
