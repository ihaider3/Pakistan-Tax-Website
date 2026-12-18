import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import nextConfig from "../../../next.config";

const HOMEPAGE_REDIRECT_SOURCES = [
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
];

describe("Prompt 97 — Permanent 308 redirects for 12 GSC 404 URLs", () => {
  it("defines exact permanent (308) redirects to / for all 12 URLs", async () => {
    expect(typeof nextConfig.redirects).toBe("function");
    const redirects = await nextConfig.redirects!();

    for (const source of HOMEPAGE_REDIRECT_SOURCES) {
      const rule = redirects.find((r) => r.source === source);
      expect(rule, `Missing redirect for ${source}`).toBeDefined();
      expect(rule?.destination).toBe("/");
      expect(rule?.permanent).toBe(true);
    }
  });

  it("keeps existing P54/P65/P92/*.vercel.app redirects intact with no unguarded catch-all", async () => {
    const redirects = await nextConfig.redirects!();

    const preserved = [
      { source: "/salary-calculator", destination: "/salary-tax-calculator" },
      { source: "/property-calculator", destination: "/property-tax-calculator" },
      { source: "/income-tax-calculator", destination: "/salary-tax-calculator" },
      { source: "/capital-gains-tax-calculator", destination: "/property-tax-calculator" },
    ];
    for (const p of preserved) {
      const match = redirects.find((r) => r.source === p.source);
      expect(match?.destination).toBe(p.destination);
      expect(match?.permanent).toBe(true);
    }

    const hostRule = redirects.find((r) => r.source === "/:path*");
    expect(hostRule?.has).toEqual([{ type: "host", value: ".*\\.vercel\\.app" }]);

    const unguardedWildcard = redirects.find(
      (r) => (r.source.includes("*") || r.source.includes(":")) && (!r.has || r.has.length === 0)
    );
    expect(unguardedWildcard).toBeUndefined();
  });

  it("keeps sitemap.xml at 13 URLs without redirected paths", () => {
    const sitemap = fs.readFileSync(path.join(process.cwd(), "public/sitemap.xml"), "utf-8");
    const locs = sitemap.match(/<loc>.*?<\/loc>/g) ?? [];
    expect(locs).toHaveLength(13);
    for (const source of HOMEPAGE_REDIRECT_SOURCES) {
      expect(sitemap).not.toContain(source);
    }
  });
});
