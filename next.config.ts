import type { NextConfig } from "next";
import cloudinaryAssets from "./src/content/cloudinary-assets.json";
import wordpressAssets from "./src/content/wordpress-assets.json";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Keep concurrent page reads within the WordPress host capacity.
  experimental: {
    serverActions: { bodySizeLimit: "4.4mb" },
    staticGenerationMaxConcurrency: 2,
    staticGenerationMinPagesPerWorker: 80,
  },
  typedRoutes: true,
  images: {
    qualities: [68, 75, 78, 100],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "onespaceadmin.onepws.com",
        pathname: "/wp-content/uploads/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/dxzttptsl/**",
      },
    ],
  },
  async headers() {
    return [
      {
        // 3D models change rarely; allow caching but pick up replacements.
        source: "/model-assets/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600, stale-while-revalidate=86400",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        // GLB/USDZ models are proxied from WordPress uploads so the viewer
        // never needs cross-origin access. Only these two extensions pass.
        {
          source: "/model-assets/:path(.+\\.(?:glb|usdz))",
          destination: "https://onespaceadmin.onepws.com/wp-content/uploads/:path",
        },
      ],
      // Use bundled copies of static assets before requesting the remote mirror.
      afterFiles: [
        ...Object.entries({
          ...cloudinaryAssets,
          ...wordpressAssets,
        }).flatMap(([source, destination]) => {
          // Direct requests can retain %20 while the image optimizer decodes it.
          const encoded = encodeURI(source);
          return encoded === source
            ? [{ source, destination }]
            : [{ source, destination }, { source: encoded, destination }];
        }),
      ],

      fallback: [],
    };
  },
};

export default nextConfig;
