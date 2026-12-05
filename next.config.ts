import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  serverExternalPackages: ["pdf-parse", "mammoth", "nodemailer", "@prisma/client"],
  experimental: {
    cpus: 1,
  },
};

export default nextConfig;
