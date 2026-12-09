import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  // Razorpay + mongodb are server-only; keep them out of the client bundle.
  serverExternalPackages: ["mongodb", "razorpay", "nodemailer"],
  // Make sure the OG image fonts ship with the serverless function.
  outputFileTracingIncludes: { "/api/og": ["./assets/**/*", "./public/brand/tgc-logo-wordmark-light.png"] },
  async headers() {
    return [
      {
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
