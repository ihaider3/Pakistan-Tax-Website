import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const read = (p: string) => fs.readFileSync(path.join(root, p), "utf-8");

describe("guides cluster", () => {
  it("guides index links the salary tax guide with self-canonical", () => {
    const page = read("src/app/guides/page.tsx");
    expect(page).toContain("canonical: `${siteUrl}/guides`");
    expect(page).toContain("/guides/how-to-calculate-salary-tax-pakistan-2026-27");
  });

  it("salary guide derives tables from existing rates and calculator, no hardcoded tax", () => {
    const page = read("src/app/guides/how-to-calculate-salary-tax-pakistan-2026-27/page.tsx");
    expect(page).toContain("salaryRates2026_27.slabs.map");
    expect(page).toContain("calculateSalaryTax(m, \"monthly\", \"2026-27\")");
    expect(page).toContain('href="/salary-tax-calculator"');
    expect(page).toContain('href="/methodology"');
    expect(page).toContain('"@type": "Article"');
    expect(page).toContain('"@type": "FAQPage"');
  });

  it("sitemap and footer expose the guides", () => {
    const sitemap = read("public/sitemap.xml");
    expect(sitemap).toContain("<loc>https://calculationhubs.com/guides</loc>");
    expect(sitemap).toContain(
      "<loc>https://calculationhubs.com/guides/how-to-calculate-salary-tax-pakistan-2026-27</loc>"
    );
    expect(read("src/components/Footer.tsx")).toContain('href: "/guides"');
  });
});
