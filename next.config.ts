import type { NextConfig } from "next";

// Every page is static. Cache Components is left off on purpose: it keeps old
// routes mounted but hidden, which breaks pinned ScrollTriggers and duplicates #start.
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
