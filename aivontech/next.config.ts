import type { NextConfig } from "next";

const isVercel = Boolean(process.env.VERCEL);
const defaultBackendUrl = isVercel
  ? "https://aivontechbackend.vercel.app"
  : "http://127.0.0.1:8000";

const backendApiUrl = (process.env.BACKEND_API_URL || defaultBackendUrl).replace(/\/$/, "");
const googleAuthUrl =
  process.env.NEXT_PUBLIC_GOOGLE_AUTH_URL ||
  (isVercel
    ? "https://aivontechbackend.vercel.app/api/v1/auth/google/login"
    : "/api/v1/auth/google/login");

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_GOOGLE_AUTH_URL: googleAuthUrl,
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${backendApiUrl}/api/:path*`,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/portfolio",
        destination: "/services",
        permanent: false,
      },
      {
        source: "/insights",
        destination: "/services",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
