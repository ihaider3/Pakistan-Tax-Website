import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import nextConfig from "../../../next.config";

describe("Prompt 92 — Permanent 308 redirects for capital-gains and PTA 404 URLs", () => {
  it("defines exact permanent (308) redirects for /capital-gains-tax-calculator and /pta-tax-calculator", async () => {
    expect(typeof nextConfig.redirects).toBe("function");
    const redirects = await nextConfig.redirects!();

    const cgt = redirects.find((r) => r.source === "/capital-gains-tax-calculator");
    expect(cgt).toBeDefined();
    expect(cgt?.destination).toBe("/property-tax-calculator");
    expect(cgt?.permanent).toBe(true);

    const pta = redirects.find((r) => r.source === "/pta-tax-calculator");
    expect(pta).toBeDefined();
    expect(pta?.destination).toBe("/");
    expect(pta?.permanent).toBe(true);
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

  it("keeps sitemap.xml at exactly 12 URLs without redirected paths", () => {
    const sitemap = fs.readFileSync(path.join(process.cwd(), "public/sitemap.xml"), "utf-8");
    const locs = sitemap.match(/<loc>.*?<\/loc>/g) ?? [];
    expect(locs).toHaveLength(12);
    expect(sitemap).not.toContain("capital-gains-tax-calculator");
    expect(sitemap).not.toContain("pta-tax-calculator");
  });
});
