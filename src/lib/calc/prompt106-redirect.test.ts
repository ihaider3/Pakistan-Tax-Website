import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import nextConfig from "../../../next.config";
import { calculateGst } from "./gst";

describe("P106 — Permanent 308 redirect for /guides/how-to-calculate-gst-pakistan", () => {
  it("defines exact permanent (308) redirect to /gst-calculator", async () => {
    expect(typeof nextConfig.redirects).toBe("function");
    const redirects = await nextConfig.redirects!();

    const rule = redirects.find((r) => r.source === "/guides/how-to-calculate-gst-pakistan");
    expect(rule).toBeDefined();
    expect(rule?.destination).toBe("/gst-calculator");
    expect(rule?.permanent).toBe(true);
  });

  it("keeps P103-P105 redirects intact and adds no unguarded wildcard catch-all", async () => {
    const redirects = await nextConfig.redirects!();
    expect(redirects.find((r) => r.source === "/guides/salary-tax-guide-pakistan")?.permanent).toBe(true);
    expect(redirects.find((r) => r.source === "/ptatax-calculator")?.permanent).toBe(true);
    expect(redirects.find((r) => r.source === "/guides/how-to-calculate-zakat-on-gold-pakistan")?.permanent).toBe(true);

    const unguardedWildcard = redirects.find(
      (r) => (r.source.includes("*") || r.source.includes(":")) && (!r.has || r.has.length === 0)
    );
    expect(unguardedWildcard).toBeUndefined();
  });

  it("keeps sitemap.xml at 15 URLs without /guides/how-to-calculate-gst-pakistan", () => {
    const sitemap = fs.readFileSync(path.join(process.cwd(), "public/sitemap.xml"), "utf-8");
    const locs = sitemap.match(/<loc>(.*?)<\/loc>/g) ?? [];
    expect(locs).toHaveLength(15);
    const urls = locs.map((l) => l.replace(/<\/?loc>/g, ""));
    expect(urls).not.toContain("https://calculationhubs.com/guides/how-to-calculate-gst-pakistan");
  });

  it("keeps GST Rs 10,000 Add 18% formula intact (GST Rs 1,800, total Rs 11,800)", () => {
    const res = calculateGst(10000, "add", 18);
    expect(res.gstAmount).toBe(1800);
    expect(res.totalAmount).toBe(11800);
  });
});
