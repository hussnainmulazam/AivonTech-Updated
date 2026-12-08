import type { NextConfig } from "next";

const defaultBackendUrl = process.env.VERCEL
  ? "https://aivontechbackend.vercel.app"
  : "http://127.0.0.1:8000";

const backendApiUrl = (process.env.BACKEND_API_URL || defaultBackendUrl).replace(/\/$/, "");

const nextConfig: NextConfig = {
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
