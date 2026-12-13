import type { NextConfig } from "next";

// Per-user, auth-gated app: every page is dynamic, so the previous caching model is simpler than Cache Components.
const nextConfig: NextConfig = {
  devIndicators: false,
  serverExternalPackages: ["unpdf", "mammoth", "@electric-sql/pglite"],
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
