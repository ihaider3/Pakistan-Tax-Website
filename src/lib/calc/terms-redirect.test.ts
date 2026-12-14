import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import nextConfig from "../../../next.config";

describe("Permanent 308 redirect from /terms to /disclaimer", () => {
  it("defines permanent (308) redirect from /terms to /disclaimer", async () => {
    expect(typeof nextConfig.redirects).toBe("function");
    const redirects = await nextConfig.redirects!();
    const rule = redirects.find((r) => r.source === "/terms");

    expect(rule).toBeDefined();
    expect(rule?.destination).toBe("/disclaimer");
    expect(rule?.permanent).toBe(true);
  });

  it("keeps sitemap.xml at 12 URLs without /terms", () => {
    const sitemap = fs.readFileSync(path.join(process.cwd(), "public/sitemap.xml"), "utf-8");
    const locs = sitemap.match(/<loc>.*?<\/loc>/g) ?? [];
    expect(locs).toHaveLength(12);
    expect(sitemap).not.toContain("/terms");
  });
});
