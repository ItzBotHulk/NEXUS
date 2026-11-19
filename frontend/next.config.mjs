/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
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
        source: "/backend-api/:path*",
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
