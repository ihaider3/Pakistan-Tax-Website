import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf-8");

describe("SEO foundation batch (seo/muse-foundation)", () => {
  it("declares en-PK as the document language", () => {
    expect(read("src/app/layout.tsx")).toContain('<html lang="en-PK"');
  });

  it("keeps the offline utility page out of the index", () => {
    const layout = read("src/app/offline/layout.tsx");
    expect(layout).toContain("index: false");
    expect(layout).toContain("follow: false");
  });

  it("enriches calculator WebApplication schema with identity and publisher", () => {
    const shell = read("src/components/CalculatorShell.tsx");
    expect(shell).toContain('"@type": "WebApplication"');
    expect(shell).toContain("#webapplication");
    expect(shell).toContain("description: content.metaDescription");
    expect(shell).toContain('inLanguage: "en-PK"');
    expect(shell).toContain("isAccessibleForFree: true");
    expect(shell).toContain("#organization");
  });

  it("lists all six calculators in homepage ItemList schema", () => {
    const home = read("src/app/page.tsx");
    expect(home).toContain('"@type": "ItemList"');
    for (const slug of [
      "salary-tax-calculator",
      "zakat-calculator",
      "property-tax-calculator",
      "gst-calculator",
      "fitrana-calculator",
      "ushr-calculator",
    ]) {
      expect(home).toContain(`\${siteUrl}/${slug}`);
    }
  });

  it("targets real Search Console queries in salary and GST descriptions", () => {
    const salary = read("src/app/salary-tax-calculator/layout.tsx");
    expect(salary).toContain("salary tax calculator Pakistan 2026-27");
    expect(salary).toContain("income tax on salary");
    const gst = read("src/app/gst-calculator/layout.tsx");
    expect(gst).toContain("GST calculator Pakistan");
    expect(gst).toContain("sales tax calculator");
  });
});
