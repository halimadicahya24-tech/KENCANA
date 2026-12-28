import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.137.1", "*.trycloudflare.com"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
