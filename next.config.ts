import type { NextConfig } from "next";

const workerBuild = Boolean(process.env.WRANGLER_COMMAND);

const nextConfig: NextConfig = {
  // O Next externaliza bcrypt por padrão. Inclua-o no bundle para o alias valer no Worker.
  transpilePackages: workerBuild ? ["bcrypt"] : undefined,
  turbopack: workerBuild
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
