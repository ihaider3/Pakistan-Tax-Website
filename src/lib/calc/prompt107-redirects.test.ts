import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import nextConfig from "../../../next.config";
import { calculateGst } from "./gst";

const P107_REDIRECTS = [
  {
    source: "/guides/how-to-calculate-property-tax-pakistan",
    destination: "/property-tax-calculator",
  },
  {
    source: "/guides/how-to-calculate-gst-in-pakistan",
    destination: "/gst-calculator",
  },
] as const;

describe("P107 — Permanent 308 redirects for 2 dead GSC guide URLs", () => {
  it("defines exact permanent (308) redirects for both dead guide URLs", async () => {
    expect(typeof nextConfig.redirects).toBe("function");
    const redirects = await nextConfig.redirects!();

    for (const item of P107_REDIRECTS) {
      const rule = redirects.find((r) => r.source === item.source);
      expect(rule, `Missing redirect for ${item.source}`).toBeDefined();
      expect(rule?.destination).toBe(item.destination);
      expect(rule?.permanent).toBe(true);
    }
  });

  it("keeps P103-P106 redirects intact and adds no unguarded wildcard catch-all", async () => {
    const redirects = await nextConfig.redirects!();
    expect(redirects.find((r) => r.source === "/guides/how-to-calculate-gst-pakistan")?.permanent).toBe(true);
    expect(redirects.find((r) => r.source === "/guides/how-to-calculate-zakat-on-gold-pakistan")?.permanent).toBe(true);

    const unguardedWildcard = redirects.find(
      (r) => (r.source.includes("*") || r.source.includes(":")) && (!r.has || r.has.length === 0)
    );
    expect(unguardedWildcard).toBeUndefined();
  });

  it("keeps sitemap.xml at 15 URLs without P107 dead guide URLs", () => {
    const sitemap = fs.readFileSync(path.join(process.cwd(), "public/sitemap.xml"), "utf-8");
    const locs = sitemap.match(/<loc>(.*?)<\/loc>/g) ?? [];
    expect(locs).toHaveLength(15);
    const urls = locs.map((l) => l.replace(/<\/?loc>/g, ""));
    for (const item of P107_REDIRECTS) {
      expect(urls).not.toContain(`https://calculationhubs.com${item.source}`);
    }
  });

  it("keeps GST Rs 10,000 Add 18% formula intact (GST Rs 1,800, total Rs 11,800)", () => {
    const res = calculateGst(10000, "add", 18);
    expect(res.gstAmount).toBe(1800);
    expect(res.totalAmount).toBe(11800);
  });
});
