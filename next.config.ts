import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // As fotos vão nas Server Actions, já reduzidas no browser. A margem cobre HEIC por converter.
  experimental: { serverActions: { bodySizeLimit: "20mb" }, proxyClientMaxBodySize: "20mb" },
};

export default nextConfig;
