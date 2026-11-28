import type { NextConfig } from "next";

/**
 * Two hosting targets from one codebase:
 *  - Vercel (VERCEL=1 is set automatically): normal Next.js build. Pages are still
 *    prerendered; /api/lead runs as a serverless function (route.vercel.ts).
 *  - Anywhere else (Cloudflare Pages): static export to ./out; /api/lead is
 *    served by functions/api/lead.ts and headers come from public/_headers.
 */
const onVercel = !!process.env.VERCEL || process.env.DEPLOY_TARGET === "vercel";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  ...(onVercel ? {} : { output: "export" as const }),
  trailingSlash: true,
  images: { unoptimized: true }, // images are pre-optimised WebP
  pageExtensions: onVercel ? ["tsx", "ts", "vercel.ts"] : ["tsx", "ts"],
  ...(onVercel
    ? {
        // Bundle the private PDFs with /api/file so it can send them after the form.
        outputFileTracingIncludes: { "/api/file": ["./private/brochures/**/*"] },
        async headers() {
          return [
            { source: "/:path*", headers: securityHeaders },
            { source: "/images/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
          ];
        },
      }
    : {}),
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
