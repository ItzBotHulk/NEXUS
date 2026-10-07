"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const auth_routes_js_1 = __importDefault(require("./routes/auth.routes.js"));
const company_routes_js_1 = __importDefault(require("./routes/company.routes.js"));
const problems_routes_js_1 = __importDefault(require("./routes/problems.routes.js"));
const execution_routes_js_1 = __importDefault(require("./routes/execution.routes.js"));
const leaderboard_routes_js_1 = __importDefault(require("./routes/leaderboard.routes.js"));
const user_routes_js_1 = __importDefault(require("./routes/user.routes.js"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// CORS setup to allow frontend requests (from localhost:3000, Vercel deployments, or all origins)
app.use((0, cors_1.default)({
    origin: (origin, callback) => {
        // Allow all origins in dev or matching client domains
        callback(null, true);
    },
    credentials: true,
}));
app.use(express_1.default.json());
// Health Check Endpoint
app.get("/health", (_req, res) => {
    res.json({
        status: "healthy",
        service: "NEXUS Core Backend",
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
// 404 handler
app.use((_req, res) => {
    res.status(404).json({ error: "API route not found" });
});
app.listen(PORT, () => {
    console.log(`🚀 NEXUS Backend API server running on port ${PORT}`);
    console.log(`⚡ Health check: http://localhost:${PORT}/health`);
});
exports.default = app;
