import { Request, Response, NextFunction } from "express";
import { env } from "../config/env.js";

// Security headers middleware (equivalent to helmet)
export function securityHeaders(req: Request, res: Response, next: NextFunction) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
  res.setHeader("Permissions-Policy", "camera=(), microphone=*, geolocation=()");
  next();
}

// Structured request logging
export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();
  const { method, url } = req;

  res.on("finish", () => {
    const duration = Date.now() - start;
    const status = res.statusCode;
    const logLevel = status >= 500 ? "ERROR" : status >= 400 ? "WARN" : "INFO";
    const timestamp = new Date().toISOString();

    console.log(
      `[${timestamp}] [${logLevel}] ${method} ${url} -> ${status} (${duration}ms)`
    );
  });

  next();
}

// In-memory rate limiting middleware: max 120 requests per minute per IP
const requestCounts = new Map<string, { count: number; resetAt: number }>();

export function apiRateLimiter(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const windowMs = 60 * 1000; // 1 minute
  const maxRequests = 120;

  const current = requestCounts.get(ip);

  if (!current || now > current.resetAt) {
    requestCounts.set(ip, { count: 1, resetAt: now + windowMs });
    return next();
  }

  current.count++;

  if (current.count > maxRequests) {
    return res.status(429).json({
      error: "Too many requests. Please wait a minute before trying again.",
      retryAfterSeconds: Math.ceil((current.resetAt - now) / 1000),
    });
  }

  next();
}

// Dynamic CORS origin checker
export function getCorsOrigin(origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) {
  if (!origin) return callback(null, true);

  const allowedOrigins = [
    env.CLIENT_ORIGIN,
    "http://localhost:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3000",
  ];

  // Allow localhost, Vercel deployments (*.vercel.app), or specified CLIENT_ORIGIN
  const isAllowed =
    allowedOrigins.includes(origin) ||
    origin.endsWith(".vercel.app") ||
    origin.endsWith(".onrender.com");

  if (isAllowed) {
    callback(null, true);
  } else {
    // In dev mode allow all; in prod restrict
    if (env.NODE_ENV === "development") {
      callback(null, true);
    } else {
      callback(new Error(`CORS blocked for origin: ${origin}`));
    }
  }
}
