import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Page fades and the card-to-garment photo. Browsers without support just switch pages.
  experimental: { viewTransition: true },
  // Links shared before pieces had their own pages
  async redirects() {
    return [{
      source: "/collections",
      has: [{ type: "query", key: "sku", value: "(?<sku>.+)" }],
      destination: "/collections/:sku",
      permanent: false,
    }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  images: {
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
  },
};

export default nextConfig;
