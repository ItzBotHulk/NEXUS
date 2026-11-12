import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(5000),
  JWT_SECRET: z.string().min(16).default("nexus_super_secret_jwt_key_32bytes_min_length_12345"),
  CLIENT_ORIGIN: z.string().default("http://localhost:3000"),
  DATABASE_URL: z.string().default("file:./dev.db"),

  // Runner Configuration (Judge0 / Piston / Local)
  RUNNER_PROVIDER: z.enum(["PISTON", "JUDGE0", "LOCAL"]).default("LOCAL"),
  PISTON_URL: z.string().url().default("https://emkc.org/api/v2/piston"),
  JUDGE0_URL: z.string().url().default("https://judge0-ce.p.rapidapi.com"),
  JUDGE0_API_KEY: z.string().optional(),

  // LiveKit Voice Calling
  LIVEKIT_URL: z.string().default("wss://nexus-dev.livekit.cloud"),
  LIVEKIT_API_KEY: z.string().default("devkey"),
  LIVEKIT_API_SECRET: z.string().default("secret_32bytes_nexus_voice_call_dev_123456"),

  // Stripe Billing
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),

  // Render Keep-Alive
  KEEP_ALIVE: z.coerce.boolean().default(false),
  SELF_URL: z.string().url().optional(),
});

function loadEnv() {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    console.warn("⚠️ Environment variables validation warning:", parsed.error.flatten().fieldErrors);
    return envSchema.parse({
      ...process.env,
      NODE_ENV: process.env.NODE_ENV || "development",
      PORT: process.env.PORT || 5000,
    });
  }
  return parsed.data;
}

export const env = loadEnv();
