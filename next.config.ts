import type { NextConfig } from "next";
import cloudinaryAssets from "./src/content/cloudinary-assets.json";
import wordpressAssets from "./src/content/wordpress-assets.json";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  typedRoutes: true,
  images: {
    qualities: [68, 75],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "onespace.onepws.com",
        pathname: "/wp-content/uploads/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/dxzttptsl/**",
      },
    ],
  },
  async rewrites() {
    return {
      beforeFiles: Object.entries({
        ...cloudinaryAssets,
        ...wordpressAssets,
      }).map(([source, destination]) => ({ source, destination })),
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
