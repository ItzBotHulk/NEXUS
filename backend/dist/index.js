"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.io = exports.server = exports.app = void 0;
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const auth_routes_js_1 = __importDefault(require("./routes/auth.routes.js"));
const company_routes_js_1 = __importDefault(require("./routes/company.routes.js"));
const problems_routes_js_1 = __importDefault(require("./routes/problems.routes.js"));
const execution_routes_js_1 = __importDefault(require("./routes/execution.routes.js"));
const leaderboard_routes_js_1 = __importDefault(require("./routes/leaderboard.routes.js"));
const user_routes_js_1 = __importDefault(require("./routes/user.routes.js"));
const socket_js_1 = require("./realtime/socket.js");
dotenv_1.default.config();
const app = (0, express_1.default)();
exports.app = app;
const server = http_1.default.createServer(app);
exports.server = server;
const PORT = process.env.PORT || 5000;
// CORS setup to allow frontend requests (from localhost:3000, Vercel deployments, or all origins)
app.use((0, cors_1.default)({
    origin: (origin, callback) => {
        callback(null, true);
    },
    credentials: true,
}));
app.use(express_1.default.json());
// Health Check Endpoint
app.get("/health", (_req, res) => {
    res.json({
        status: "healthy",
        service: "NEXUS Core Backend (REST + Socket.io)",
        timestamp: new Date().toISOString(),
    });
});
// Mount API routes
app.use("/api/auth", auth_routes_js_1.default);
app.use("/api/company", company_routes_js_1.default);
app.use("/api/problems", problems_routes_js_1.default);
app.use("/api/execution", execution_routes_js_1.default);
app.use("/api/leaderboard", leaderboard_routes_js_1.default);
app.use("/api/user", user_routes_js_1.default);
// Initialize Socket.io Realtime Server
const io = (0, socket_js_1.setupSocketServer)(server);
exports.io = io;
// 404 handler
app.use((_req, res) => {
    res.status(404).json({ error: "API route not found" });
});
server.listen(PORT, () => {
    console.log(`🚀 NEXUS Backend server running on port ${PORT}`);
    console.log(`⚡ Health check: http://localhost:${PORT}/health`);
    console.log(`⚔️ Socket.io realtime ready on ws://localhost:${PORT}`);
});
exports.default = app;
