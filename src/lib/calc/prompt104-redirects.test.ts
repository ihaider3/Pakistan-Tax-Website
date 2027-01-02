import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import nextConfig from "../../../next.config";
import { calculateSalaryTax } from "./salary";

const P104_REDIRECTS = [
  {
    source: "/guides/how-to-calculate-zakat-on-gold",
    destination: "/zakat-calculator",
  },
  {
    source: "/guides/how-to-calculate-salary-tax-pakistan",
    destination: "/guides/how-to-calculate-salary-tax-pakistan-2026-27",
  },
  {
    source: "/ptatax-calculator",
    destination: "/pta-tax-calculator",
  },
] as const;

describe("P104 — Permanent 308 redirects for 3 dead GSC URLs", () => {
  it("defines exact permanent (308) redirects for all 3 dead URLs", async () => {
    expect(typeof nextConfig.redirects).toBe("function");
    const redirects = await nextConfig.redirects!();

    for (const item of P104_REDIRECTS) {
      const rule = redirects.find((r) => r.source === item.source);
      expect(rule, `Missing redirect for ${item.source}`).toBeDefined();
      expect(rule?.destination).toBe(item.destination);
      expect(rule?.permanent).toBe(true);
    }
  });

  it("keeps P103 redirects intact and introduces no unguarded wildcard catch-all", async () => {
    const redirects = await nextConfig.redirects!();
    const p103 = redirects.find((r) => r.source === "/guides/salary-tax-guide-pakistan");
    expect(p103?.destination).toBe("/guides/how-to-calculate-salary-tax-pakistan-2026-27");
    expect(p103?.permanent).toBe(true);

    const unguardedWildcard = redirects.find(
      (r) => (r.source.includes("*") || r.source.includes(":")) && (!r.has || r.has.length === 0)
    );
    expect(unguardedWildcard).toBeUndefined();
  });

  it("keeps sitemap.xml at 15 URLs and excludes all 3 dead URLs", () => {
    const sitemap = fs.readFileSync(path.join(process.cwd(), "public/sitemap.xml"), "utf-8");
    const locs = sitemap.match(/<loc>(.*?)<\/loc>/g) ?? [];
    expect(locs).toHaveLength(15);
    const urls = locs.map((l) => l.replace(/<\/?loc>/g, ""));
    for (const item of P104_REDIRECTS) {
      expect(urls).not.toContain(`https://calculationhubs.com${item.source}`);
    }
  });

  it("keeps Salary Tax Rs 150,000/month formula intact (Rs 6,000/mo tax, Rs 144,000 take-home)", () => {
    const res = calculateSalaryTax(150000, "monthly", "2026-27");
    expect(res.monthlyTax).toBe(6000);
    expect(res.monthlyTakeHome).toBe(144000);
  });
});
