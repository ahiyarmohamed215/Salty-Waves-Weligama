import type { NextConfig } from "next";

/**
 * Static export for ordinary Apache / cPanel hosting (no Node.js runtime).
 * `npm run build` writes the deployable site to ./out
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  experimental: {
    scrollRestoration: true,
    staleTimes: {
      dynamic: 300,
      static: 600,
    },
  },
};

export default nextConfig;
