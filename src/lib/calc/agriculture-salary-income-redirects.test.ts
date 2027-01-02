import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import nextConfig from "../../../next.config";

describe("Permanent 308 redirects for /agriculture-tax-calculator and /salary-income-tax-calculator", () => {
  it("defines exact permanent (308) redirects for both dead URLs", async () => {
    expect(typeof nextConfig.redirects).toBe("function");
    const redirects = await nextConfig.redirects!();

    const agri = redirects.find((r) => r.source === "/agriculture-tax-calculator");
    expect(agri).toBeDefined();
    expect(agri?.destination).toBe("/ushr-calculator");
    expect(agri?.permanent).toBe(true);

    const sal = redirects.find((r) => r.source === "/salary-income-tax-calculator");
    expect(sal).toBeDefined();
    expect(sal?.destination).toBe("/salary-tax-calculator");
    expect(sal?.permanent).toBe(true);
  });

  it("keeps /terms -> /disclaimer intact and uses no unguarded wildcards", async () => {
    const redirects = await nextConfig.redirects!();
    const terms = redirects.find((r) => r.source === "/terms");
    expect(terms?.destination).toBe("/disclaimer");
    expect(terms?.permanent).toBe(true);

    const unguardedWildcard = redirects.find(
      (r) => (r.source.includes("*") || r.source.includes(":")) && (!r.has || r.has.length === 0)
    );
    expect(unguardedWildcard).toBeUndefined();
  });

  it("keeps sitemap.xml at 15 URLs and excludes both dead URLs", () => {
    const sitemap = fs.readFileSync(path.join(process.cwd(), "public/sitemap.xml"), "utf-8");
    const locs = sitemap.match(/<loc>(.*?)<\/loc>/g) ?? [];
    expect(locs).toHaveLength(15);
    const urls = locs.map((l) => l.replace(/<\/?loc>/g, ""));
    expect(urls).not.toContain("https://calculationhubs.com/agriculture-tax-calculator");
    expect(urls).not.toContain("https://calculationhubs.com/salary-income-tax-calculator");
  });
});
