import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(rootDir, rel), "utf8");

describe("Technical SEO audit fixes — /offline noindex & WebApplication schema", () => {
  it("configures /offline layout with unique title and noindex, nofollow robots", () => {
    const offlineLayout = read("src/app/offline/layout.tsx");
    expect(offlineLayout).toContain('title: "Offline Mode — CalculationHub"');
    expect(offlineLayout).toContain("index: false");
    expect(offlineLayout).toContain("follow: false");
  });

  it("enriches CalculatorShell WebApplication JSON-LD with description, inLanguage, isAccessibleForFree, and publisher", () => {
    const shell = read("src/components/CalculatorShell.tsx");
    expect(shell).toContain('"@type": "WebApplication"');
    expect(shell).toContain("description: content.metaDescription");
    expect(shell).toContain('inLanguage: "en-PK"');
    expect(shell).toContain("isAccessibleForFree: true");
    expect(shell).toContain('browserRequirements: "Requires JavaScript"');
    expect(shell).toContain('publisher: { "@id": `${siteUrl}/#organization` }');
  });
});
