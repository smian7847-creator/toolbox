import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  basePath: "/qr",
  output: "standalone",
  images: { unoptimized: true },
};

export default nextConfig;
