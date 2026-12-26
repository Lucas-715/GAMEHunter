import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // O Worker não carrega o módulo nativo do bcrypt. O Next.js em Node mantém o original.
  turbopack: process.env.WRANGLER_COMMAND
    ? { resolveAlias: { bcrypt: "bcryptjs" } }
    : undefined,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'shared.akamai.steamstatic.com',
      },
    ],
  },
};

export default nextConfig;
