import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(rootDir, rel), "utf-8");

describe("Full Site SEO, Hydration, Accessibility & Performance Optimization", () => {
  it("uses LazyPrintReport on Zakat calculator to eliminate React #418 timestamp hydration mismatch", () => {
    const zakatPage = read("src/app/zakat-calculator/page.tsx");
    expect(zakatPage).toContain('import LazyPrintReport from "@/components/LazyPrintReport"');
    expect(zakatPage).toContain("<LazyPrintReport data={summaryData} language={lang} />");
    expect(zakatPage).not.toContain('import PrintReport from "@/components/PrintReport"');
  });

  it("fixes Lighthouse accessibility items across SearchBox, HeroInstallButton, and Footer", () => {
    const searchBox = read("src/components/SearchBox.tsx");
    const heroBtn = read("src/components/HeroInstallButton.tsx");
    const footer = read("src/components/Footer.tsx");

    expect(searchBox).toContain("text-slate-600");
    expect(searchBox).not.toContain("text-appText-muted/70");
    expect(heroBtn).toContain('aria-label="Install App (Free) — CalculationHub"');
    expect(footer).not.toContain("<h4");
    expect(footer).toContain("Official Calculators");
  });

  it("applies .cv-below-fold across desktop and mobile in globals.css", () => {
    const css = read("src/app/globals.css");
    const mobileIdx = css.indexOf("@media (max-width: 767px)");
    const cvIdx = css.indexOf(".cv-below-fold");
    expect(cvIdx).toBeGreaterThan(mobileIdx);
    // .cv-below-fold must come after the @media (max-width: 767px) closing brace
    const mediaCloseIdx = css.indexOf("}\n  }", mobileIdx);
    expect(cvIdx).toBeGreaterThan(mediaCloseIdx);
  });

  it("includes CalculationHubs alternateName on Homepage schema and JSON-LD on info pages", () => {
    const home = read("src/app/page.tsx");
    expect(home).toContain('alternateName: ["CalculationHubs", "calculationhubs.com"]');

    expect(read("src/app/about/page.tsx")).toContain('"@type": "AboutPage"');
    expect(read("src/app/contact/page.tsx")).toContain('"@type": "ContactPage"');
    expect(read("src/app/disclaimer/page.tsx")).toContain('"@type": "WebPage"');
    expect(read("src/app/privacy-policy/page.tsx")).toContain('"@type": "WebPage"');
    expect(read("src/app/methodology/page.tsx")).toContain('"@type": "WebPage"');
  });
});
