import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();

describe("P89 — Homepage Organization sameAs & Contact Schema", () => {
  const pageSrc = fs.readFileSync(path.join(rootDir, "src/app/page.tsx"), "utf-8");

  it("Test 1-3: keeps homepage title unchanged and adds exact sameAs, email, telephone in Organization node", () => {
    expect(pageSrc).toContain(
      "CalculationHub | Pakistan Tax Calculator 2026-27 — Salary Tax, Zakat, Property & GST"
    );
    expect(pageSrc.match(/sameAs/g)?.length ?? 0).toBe(1);
    expect(pageSrc).toContain('sameAs: ["https://www.facebook.com/profile.php?id=61597512382098"]');
    expect(pageSrc).toContain('email: "calculationhubs@gmail.com"');
    expect(pageSrc).toContain('telephone: "+92-331-2018512"');
  });

  it("Test 4 & 5: keeps WebSite, Organization, FAQPage nodes intact and excludes unrelated brand URLs", () => {
    expect(pageSrc).toContain('"@type": "WebSite"');
    expect(pageSrc).toContain('"@type": "Organization"');
    expect(pageSrc).toContain('"@type": "FAQPage"');
    expect(pageSrc).toContain('alternateName: ["CalculationHubs", "calculationhubs.com"]');
    expect(pageSrc.toLowerCase()).not.toContain("mhmarketing");
    expect(pageSrc.toLowerCase()).not.toContain("easyinvoicetools");
    expect(pageSrc.toLowerCase()).not.toContain("vercel.app");
  });
});
