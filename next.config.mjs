import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: __dirname,
  async rewrites() {
    const backendUrl =
      process.env.NEXT_PUBLIC_API_URL ||
      process.env.BACKEND_URL ||
      "https://nexus-wblh.onrender.com";
    if (!backendUrl) return [];

    return [
      {
        source: "/api/auth/register",
        destination: `${backendUrl}/api/auth/register`,
      },
      {
        source: "/api/company/:path*",
        destination: `${backendUrl}/api/company/:path*`,
      },
      {
        source: "/api/problems/:path*",
        destination: `${backendUrl}/api/problems/:path*`,
      },
      {
        source: "/api/execution/:path*",
        destination: `${backendUrl}/api/execution/:path*`,
      },
      {
        source: "/api/leaderboard/:path*",
        destination: `${backendUrl}/api/leaderboard/:path*`,
      },
      {
        source: "/backend-api/:path*",
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
