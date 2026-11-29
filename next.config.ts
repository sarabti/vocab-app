import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: [
    "192.168.*.*", // most home/office Wi-Fi
    "10.*.*.*", // some corporate/office networks
    "172.*.*.*", // iPhone hotspot (172.20.10.x), Docker, etc.
    "*.local", // mDNS hostnames like my-mac.local
    "*.ts.net", // Tailscale MagicDNS names
  ],
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
