import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Self-contained server bundle for the Docker image (see Dockerfile).
  // Vercel ignores this setting.
  output: 'standalone',
  images: {
    // No remote hosts: the optimizer only serves committed /assets images.
    // Uploads and external https images render unoptimized (see
    // src/lib/images.ts), so this server never fetches images for anyone.
    remotePatterns: [],
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
};

export default nextConfig;
