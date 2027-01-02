import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import nextConfig from "../../../next.config";

const CALCULATOR_SLUGS = [
  "salary-tax-calculator",
  "zakat-calculator",
  "property-tax-calculator",
  "gst-calculator",
  "fitrana-calculator",
  "ushr-calculator",
  "pta-tax-calculator",
] as const;

describe("Permanent 308 redirects for 7 /calculators/* GSC 404 URLs", () => {
  it("defines exact permanent (308) redirects for all 7 /calculators/<slug> URLs", async () => {
    expect(typeof nextConfig.redirects).toBe("function");
    const redirects = await nextConfig.redirects!();

    for (const slug of CALCULATOR_SLUGS) {
      const source = `/calculators/${slug}`;
      const rule = redirects.find((r) => r.source === source);
      expect(rule, `Missing redirect for ${source}`).toBeDefined();
      expect(rule?.destination).toBe(`/${slug}`);
      expect(rule?.permanent).toBe(true);
    }
  });

  it("does NOT use any /calculators/:slug wildcard rule", async () => {
    const redirects = await nextConfig.redirects!();
    const calculatorsWildcard = redirects.find(
      (r) => r.source.startsWith("/calculators/") && (r.source.includes(":") || r.source.includes("*"))
    );
    expect(calculatorsWildcard).toBeUndefined();

    const unguardedWildcard = redirects.find(
      (r) => (r.source.includes("*") || r.source.includes(":")) && (!r.has || r.has.length === 0)
    );
    expect(unguardedWildcard).toBeUndefined();
  });

  it("keeps sitemap.xml at 15 URLs with zero /calculators/ entries", () => {
    const sitemap = fs.readFileSync(path.join(process.cwd(), "public/sitemap.xml"), "utf-8");
    const locs = sitemap.match(/<loc>(.*?)<\/loc>/g) ?? [];
    expect(locs).toHaveLength(15);
    expect(sitemap).not.toContain("/calculators/");
  });
});
