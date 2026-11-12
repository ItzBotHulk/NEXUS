"use strict";
/**
 * In-memory sliding window rate limiter
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkRateLimit = checkRateLimit;
const rateLimitStore = new Map();
function checkRateLimit(identifier, limit = 15, windowMs = 60000) {
    const now = Date.now();
    const record = rateLimitStore.get(identifier);
    if (!record || now > record.resetAt) {
        rateLimitStore.set(identifier, {
            count: 1,
            resetAt: now + windowMs,
        });
        return { allowed: true, remaining: limit - 1, resetInMs: windowMs };
    }
    if (record.count >= limit) {
        return {
            allowed: false,
            remaining: 0,
            resetInMs: Math.max(0, record.resetAt - now),
        };
    }
    record.count += 1;
    return {
        allowed: true,
        remaining: limit - record.count,
        resetInMs: Math.max(0, record.resetAt - now),
    };
}
