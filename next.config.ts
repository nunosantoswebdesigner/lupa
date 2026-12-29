import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // O service worker é sempre pedido de novo, para as atualizações chegarem.
  headers: async () => [{ source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] }],
  // As fotos vão nas Server Actions, já reduzidas no browser. A margem cobre HEIC por converter.
  experimental: { serverActions: { bodySizeLimit: "20mb" }, proxyClientMaxBodySize: "20mb" },
};

export default nextConfig;
