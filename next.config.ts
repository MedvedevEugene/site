import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Produces a self-contained Node server for the VPS Docker image.
  output: "standalone",
  images: {
    dangerouslyAllowSVG: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "static.tildacdn.com",
      },
    ],
  },
};

export default nextConfig;
