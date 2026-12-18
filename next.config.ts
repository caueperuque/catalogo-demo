import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Banco embutido usado só no desenvolvimento local; não entra no pacote do servidor.
  serverExternalPackages: ["@electric-sql/pglite"],
  // A foto chega já reduzida (por volta de 100 KB), junto com os dados da peça.
  experimental: { serverActions: { bodySizeLimit: "2mb" } },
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
