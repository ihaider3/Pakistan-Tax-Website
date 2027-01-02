import type { NextConfig } from "next";

const securityHeaders = [
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "X-Frame-Options",
    value: "SAMEORIGIN",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://va.vercel-scripts.com https://pagead2.googlesyndication.com https://*.googlesyndication.com https://*.google.com https://adservice.google.com https://*.googleadservices.com https://*.googletagservices.com https://*.doubleclick.net https://*.adtrafficquality.google.com https://*.adtrafficquality.google https://tpc.googlesyndication.com https://connect.facebook.net https://bauval.org https://*.bauval.org https://cdn.cloudvideosa.com https://static.nresystems.com https://*.nresystems.com https://cdn.storageimagedisplay.com",
      "script-src-elem 'self' 'unsafe-inline' https://va.vercel-scripts.com https://pagead2.googlesyndication.com https://*.googlesyndication.com https://*.google.com https://adservice.google.com https://*.googleadservices.com https://*.googletagservices.com https://*.doubleclick.net https://*.adtrafficquality.google.com https://*.adtrafficquality.google https://tpc.googlesyndication.com https://connect.facebook.net https://bauval.org https://*.bauval.org https://cdn.cloudvideosa.com https://static.nresystems.com https://*.nresystems.com https://cdn.storageimagedisplay.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' data: https://fonts.gstatic.com",
      "img-src 'self' data: blob: https: http://cdn.storageimagedisplay.com",
      "connect-src 'self' https://api.gold-api.com https://open.er-api.com https://*.supabase.co https://va.vercel-scripts.com https://pagead2.googlesyndication.com https://*.googlesyndication.com https://*.google.com https://adservice.google.com https://*.googleadservices.com https://*.googletagservices.com https://*.adtrafficquality.google.com https://*.adtrafficquality.google https://googleads.g.doubleclick.net https://*.doubleclick.net https://www.facebook.com https://connect.facebook.net https://bauval.org https://*.bauval.org https://cdn.cloudvideosa.com https://static.nresystems.com https://*.nresystems.com https://cdn.storageimagedisplay.com",
      "frame-src 'self' https://googleads.g.doubleclick.net https://*.doubleclick.net https://*.googlesyndication.com https://*.google.com https://*.googleadservices.com https://*.adtrafficquality.google.com https://*.adtrafficquality.google https://tpc.googlesyndication.com https://www.facebook.com https://bauval.org https://*.bauval.org https://cdn.cloudvideosa.com https://static.nresystems.com https://*.nresystems.com https://cdn.storageimagedisplay.com",
      "frame-ancestors 'self'",
      "worker-src 'self' blob:",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; "),
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  productionBrowserSourceMaps: false,
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 31536000,
    deviceSizes: [390, 640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
  },
  rewrites: async () => ({
    beforeFiles: [],
    afterFiles: [],
    fallback: [],
  }),
  redirects: async () => [
    // Redirect any *.vercel.app host (aliases/previews) permanently to canonical domain
    {
      source: "/:path*",
      has: [{ type: "host", value: ".*\\.vercel\\.app" }],
      destination: "https://calculationhubs.com/:path*",
      permanent: true,
    },
    // Suppress legacy oversized root PNGs (deleted from repo; redirect to optimised /images/ versions)
    {
      source: "/CalculationHub_Logo_Full.png",
      destination: "/images/CalculationHub_Logo_Full.webp",
      permanent: true,
    },
    {
      source: "/CalculationHub_App_Icon.png",
      destination: "/images/CalculationHub_App_Icon.webp",
      permanent: true,
    },
    {
      source: "/privacy",
      destination: "/privacy-policy",
      permanent: true,
    },
    {
      source: "/terms",
      destination: "/disclaimer",
      permanent: true,
    },
    {
      source: "/zakat",
      destination: "/zakat-calculator",
      permanent: true,
    },
    {
      source: "/salary",
      destination: "/salary-tax-calculator",
      permanent: true,
    },
    {
      source: "/property",
      destination: "/property-tax-calculator",
      permanent: true,
    },
    {
      source: "/gst",
      destination: "/gst-calculator",
      permanent: true,
    },
    {
      source: "/fitrana",
      destination: "/fitrana-calculator",
      permanent: true,
    },
    {
      source: "/ushr",
      destination: "/ushr-calculator",
      permanent: true,
    },
    {
      source: "/salary-calculator",
      destination: "/salary-tax-calculator",
      permanent: true,
    },
    {
      source: "/property-calculator",
      destination: "/property-tax-calculator",
      permanent: true,
    },
    {
      source: "/income-tax-calculator",
      destination: "/salary-tax-calculator",
      permanent: true,
    },
    {
      source: "/income-tax-calculator-2025-26",
      destination: "/salary-tax-calculator",
      permanent: true,
    },
    {
      source: "/capital-gains-tax-calculator",
      destination: "/property-tax-calculator",
      permanent: true,
    },
    {
      source: "/guides/salary-tax-guide-pakistan",
      destination: "/guides/how-to-calculate-salary-tax-pakistan-2026-27",
      permanent: true,
    },
    {
      source: "/guides/zakat-guide-pakistan",
      destination: "/zakat-calculator",
      permanent: true,
    },
    {
      source: "/guides/property-tax-guide-pakistan",
      destination: "/property-tax-calculator",
      permanent: true,
    },
    {
      source: "/guides/gst-guide-pakistan",
      destination: "/gst-calculator",
      permanent: true,
    },
    {
      source: "/guides/how-to-calculate-zakat-on-gold",
      destination: "/zakat-calculator",
      permanent: true,
    },
    {
      source: "/guides/how-to-calculate-salary-tax-pakistan",
      destination: "/guides/how-to-calculate-salary-tax-pakistan-2026-27",
      permanent: true,
    },
    {
      source: "/ptatax-calculator",
      destination: "/pta-tax-calculator",
      permanent: true,
    },
    {
      source: "/guides/how-to-calculate-zakat-on-gold-pakistan",
      destination: "/zakat-calculator",
      permanent: true,
    },
    {
      source: "/guides/how-to-calculate-gst-pakistan",
      destination: "/gst-calculator",
      permanent: true,
    },
    {
      source: "/guides/how-to-calculate-property-tax-pakistan",
      destination: "/property-tax-calculator",
      permanent: true,
    },
    {
      source: "/guides/how-to-calculate-gst-in-pakistan",
      destination: "/gst-calculator",
      permanent: true,
    },
    {
      source: "/calculators/salary-tax-calculator",
      destination: "/salary-tax-calculator",
      permanent: true,
    },
    {
      source: "/calculators/zakat-calculator",
      destination: "/zakat-calculator",
      permanent: true,
    },
    {
      source: "/calculators/property-tax-calculator",
      destination: "/property-tax-calculator",
      permanent: true,
    },
    {
      source: "/calculators/gst-calculator",
      destination: "/gst-calculator",
      permanent: true,
    },
    {
      source: "/calculators/fitrana-calculator",
      destination: "/fitrana-calculator",
      permanent: true,
    },
    {
      source: "/calculators/ushr-calculator",
      destination: "/ushr-calculator",
      permanent: true,
    },
    {
      source: "/calculators/pta-tax-calculator",
      destination: "/pta-tax-calculator",
      permanent: true,
    },
    {
      source: "/agriculture-tax-calculator",
      destination: "/ushr-calculator",
      permanent: true,
    },
    {
      source: "/salary-income-tax-calculator",
      destination: "/salary-tax-calculator",
      permanent: true,
    },
    ...[
      "/age-calculator",
      "/percentage-calculator",
      "/business-days-calculator",
      "/date-duration-calculator",
      "/future-value-calculator",
      "/vehicle-loan-calculator",
      "/time-duration-calculator",
      "/compound-interest-calculator",
      "/bmi-calculator",
      "/mortgage-calculator",
      "/emi-calculator",
      "/sip-calculator",
    ].map((source) => ({
      source,
      destination: "/",
      permanent: true,
    })),
  ],
  headers: async () => [
    {
      source: "/:path*",
      headers: securityHeaders,
    },
    {
      source: "/_next/static/:path*",
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=31536000, immutable",
        },
      ],
    },
    {
      source: "/images/:path*",
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=31536000, immutable",
        },
      ],
    },
    {
      source: "/sw.js",
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=0, must-revalidate",
        },
        {
          key: "Service-Worker-Allowed",
          value: "/",
        },
      ],
    },
    {
      source: "/manifest.json",
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=0, must-revalidate",
        },
      ],
    },
    {
      source: "/(robots.txt|sitemap.xml)",
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=86400, stale-while-revalidate=86400",
        },
      ],
    },
    {
      source: "/:path*",
      has: [{ type: "host", value: ".*\\.vercel\\.app" }],
      headers: [
        {
          key: "X-Robots-Tag",
          value: "noindex, nofollow",
        },
      ],
    },
  ],
};

export default nextConfig;
