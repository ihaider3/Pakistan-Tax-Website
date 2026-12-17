import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import nextConfig from "../../../next.config";

describe("Prompt 92 — Permanent 308 redirect for capital-gains 404 URL (PTA now live page)", () => {
  it("defines permanent (308) redirect for /capital-gains-tax-calculator and removes /pta-tax-calculator redirect once page is live", async () => {
    expect(typeof nextConfig.redirects).toBe("function");
    const redirects = await nextConfig.redirects!();

    const cgt = redirects.find((r) => r.source === "/capital-gains-tax-calculator");
    expect(cgt).toBeDefined();
    expect(cgt?.destination).toBe("/property-tax-calculator");
    expect(cgt?.permanent).toBe(true);

    const pta = redirects.find((r) => r.source === "/pta-tax-calculator");
    expect(pta).toBeUndefined();
  });

  it("keeps existing P54/P65/host redirects intact and avoids wildcard catch-alls without host constraint", async () => {
    const redirects = await nextConfig.redirects!();

    const required = [
      { source: "/salary-calculator", destination: "/salary-tax-calculator" },
      { source: "/property-calculator", destination: "/property-tax-calculator" },
      { source: "/income-tax-calculator", destination: "/salary-tax-calculator" },
      { source: "/income-tax-calculator-2025-26", destination: "/salary-tax-calculator" },
    ];
    for (const r of required) {
      const found = redirects.find((x) => x.source === r.source);
      expect(found?.destination).toBe(r.destination);
      expect(found?.permanent).toBe(true);
    }

    const hostRule = redirects.find((x) => x.source === "/:path*");
    expect(hostRule?.has).toEqual([{ type: "host", value: ".*\\.vercel\\.app" }]);

    // No unguarded wildcard redirects that would swallow 404s on canonical domain
    const unguardedWildcard = redirects.find(
      (x) => (x.source.includes("*") || x.source.includes(":")) && (!x.has || x.has.length === 0)
    );
    expect(unguardedWildcard).toBeUndefined();
  });

  it("keeps sitemap.xml at 13 URLs (including /pta-tax-calculator) without redirected paths", () => {
    const sitemap = fs.readFileSync(path.join(process.cwd(), "public/sitemap.xml"), "utf-8");
    const locs = sitemap.match(/<loc>.*?<\/loc>/g) ?? [];
    expect(locs).toHaveLength(13);
    expect(sitemap).not.toContain("capital-gains-tax-calculator");
    expect(sitemap).toContain("pta-tax-calculator");
  });
});
