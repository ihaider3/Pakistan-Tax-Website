import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import nextConfig from "../../../next.config";
import { calculateSalaryTax } from "./salary";

const GUIDE_REDIRECTS = [
  {
    source: "/guides/salary-tax-guide-pakistan",
    destination: "/guides/how-to-calculate-salary-tax-pakistan-2026-27",
  },
  {
    source: "/guides/zakat-guide-pakistan",
    destination: "/zakat-calculator",
  },
  {
    source: "/guides/property-tax-guide-pakistan",
    destination: "/property-tax-calculator",
  },
  {
    source: "/guides/gst-guide-pakistan",
    destination: "/gst-calculator",
  },
] as const;

describe("P103 — Permanent 308 redirects for 4 dead GSC guide URLs", () => {
  it("defines exact permanent (308) redirects for all 4 dead guide URLs", async () => {
    expect(typeof nextConfig.redirects).toBe("function");
    const redirects = await nextConfig.redirects!();

    for (const item of GUIDE_REDIRECTS) {
      const rule = redirects.find((r) => r.source === item.source);
      expect(rule, `Missing redirect for ${item.source}`).toBeDefined();
      expect(rule?.destination).toBe(item.destination);
      expect(rule?.permanent).toBe(true);
    }
  });

  it("does not add any unguarded wildcard catch-all under /guides", async () => {
    const redirects = await nextConfig.redirects!();
    const unguardedWildcard = redirects.find(
      (r) => (r.source.includes("*") || r.source.includes(":")) && (!r.has || r.has.length === 0)
    );
    expect(unguardedWildcard).toBeUndefined();
  });

  it("keeps sitemap.xml at 15 URLs and excludes all 4 dead guide URLs", () => {
    const sitemap = fs.readFileSync(path.join(process.cwd(), "public/sitemap.xml"), "utf-8");
    const locs = sitemap.match(/<loc>.*?<\/loc>/g) ?? [];
    expect(locs).toHaveLength(15);
    for (const item of GUIDE_REDIRECTS) {
      expect(sitemap).not.toContain(item.source);
    }
  });

  it("keeps Salary Tax Rs 150,000/month formula intact (Rs 6,000/mo tax, Rs 144,000 take-home)", () => {
    const res = calculateSalaryTax(150000, "monthly", "2026-27");
    expect(res.monthlyTax).toBe(6000);
    expect(res.monthlyTakeHome).toBe(144000);
  });
});
