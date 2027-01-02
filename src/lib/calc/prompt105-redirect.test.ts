import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import nextConfig from "../../../next.config";
import { calculateSalaryTax } from "./salary";

describe("P105 — Permanent 308 redirect for /guides/how-to-calculate-zakat-on-gold-pakistan", () => {
  it("defines exact permanent (308) redirect to /zakat-calculator", async () => {
    expect(typeof nextConfig.redirects).toBe("function");
    const redirects = await nextConfig.redirects!();

    const rule = redirects.find((r) => r.source === "/guides/how-to-calculate-zakat-on-gold-pakistan");
    expect(rule).toBeDefined();
    expect(rule?.destination).toBe("/zakat-calculator");
    expect(rule?.permanent).toBe(true);
  });

  it("keeps P103/P104 redirects intact and adds no unguarded wildcard catch-all", async () => {
    const redirects = await nextConfig.redirects!();
    expect(redirects.find((r) => r.source === "/guides/salary-tax-guide-pakistan")?.permanent).toBe(true);
    expect(redirects.find((r) => r.source === "/guides/how-to-calculate-zakat-on-gold")?.permanent).toBe(true);

    const unguardedWildcard = redirects.find(
      (r) => (r.source.includes("*") || r.source.includes(":")) && (!r.has || r.has.length === 0)
    );
    expect(unguardedWildcard).toBeUndefined();
  });

  it("keeps sitemap.xml at 15 URLs without /guides/how-to-calculate-zakat-on-gold-pakistan", () => {
    const sitemap = fs.readFileSync(path.join(process.cwd(), "public/sitemap.xml"), "utf-8");
    const locs = sitemap.match(/<loc>(.*?)<\/loc>/g) ?? [];
    expect(locs).toHaveLength(15);
    const urls = locs.map((l) => l.replace(/<\/?loc>/g, ""));
    expect(urls).not.toContain("https://calculationhubs.com/guides/how-to-calculate-zakat-on-gold-pakistan");
  });

  it("keeps Salary Tax Rs 150,000/month formula intact (Rs 6,000/mo tax, Rs 144,000 take-home)", () => {
    const res = calculateSalaryTax(150000, "monthly", "2026-27");
    expect(res.monthlyTax).toBe(6000);
    expect(res.monthlyTakeHome).toBe(144000);
  });
});
