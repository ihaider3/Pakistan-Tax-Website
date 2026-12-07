import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { calculateZakat } from "./zakat";
import { formatRupees } from "./money";
import { zakatPageContent } from "@/content/calc/zakat";

const rootDir = process.cwd();

describe("Prompt 87 — Zakat per-tola gold FAQ & 'gold price in Pakistan' label", () => {
  const zakatPageSrc = fs.readFileSync(
    path.join(rootDir, "src/app/zakat-calculator/page.tsx"),
    "utf-8"
  );
  const zakatLayoutSrc = fs.readFileSync(
    path.join(rootDir, "src/app/zakat-calculator/layout.tsx"),
    "utf-8"
  );

  it("Test 1: keeps Title, H1, and Meta Description unchanged", () => {
    expect(zakatLayoutSrc).toContain(
      'title: "Zakat Calculator Pakistan — Nisab 2026 | CalculationHub"'
    );
    expect(zakatLayoutSrc).toContain(
      "Calculate 2.5% Zakat on cash, gold, silver and business assets with live Hanafi Nisab verification in Pakistan. 100% private, free, and instant breakdown."
    );
    expect(zakatPageContent.h1).toBe("Zakat Calculator Pakistan");
  });

  it("Test 2 & 3: adds 'What is the Zakat on gold per tola in Pakistan?' wired dynamically to liveGoldRate (never hardcoded)", () => {
    expect(zakatPageSrc).toContain("What is the Zakat on gold per tola in Pakistan?");
    expect(zakatPageSrc).not.toContain("388,955");
    expect(zakatPageSrc).not.toContain("9,724");
    expect(zakatPageSrc).toContain("formatRupees(liveGoldRate, { prefix: false })");
    expect(zakatPageSrc).toContain("formatRupees(liveGoldRate * 0.025, { prefix: false })");
  });

  it("Test 3 & 4 (TRAP): rounds per-tola Zakat to nearest rupee dynamically at any rate", () => {
    // Reference live rate example
    expect(formatRupees(388955, { prefix: false })).toBe("388,955");
    expect(formatRupees(388955 * 0.025, { prefix: false })).toBe("9,724");

    // Trap test: bundled fallback rate ~378,883.54 -> Rs 378,884 and Rs 9,472
    expect(formatRupees(378883.54, { prefix: false })).toBe("378,884");
    expect(formatRupees(378883.54 * 0.025, { prefix: false })).toBe("9,472");
  });

  it("Test 5 & 6: preserves existing gold/silver FAQs and adds 'gold price in Pakistan' label once", () => {
    expect(zakatPageSrc).toContain("What is the Zakat nisab on gold in Pakistan?");
    expect(zakatPageSrc).toContain("How much Zakat is due on 1 tola of gold in Pakistan?");
    expect(zakatPageSrc).toContain("How much Zakat on 10 tola gold is due in Pakistan?");
    expect(zakatPageSrc).toContain("What is the 24k gold rate in Pakistan today?");
    expect(zakatPageSrc).toContain("How much Zakat is due on silver in Pakistan?");

    const labelMatches = zakatPageSrc.match(/gold price in Pakistan/gi) ?? [];
    expect(labelMatches).toHaveLength(1);
    expect(zakatPageSrc).toContain("Today&apos;s gold price in Pakistan:");
  });

  it("Test 7: 10 tola gold owes 2.5% and below-nisab holdings owe no Zakat", () => {
    const rate = 388955;
    const due10Tola = calculateZakat({
      cashInHand: 0,
      bankSavings: 0,
      goldUnit: "tola",
      goldQuantity: 10,
      goldRatePerTola: rate,
      silverUnit: "tola",
      silverQuantity: 0,
      silverRatePerTola: 4798,
      businessStock: 0,
      investments: 0,
      debtsToDeduct: 0,
    });
    expect(due10Tola.isZakatDue).toBe(true);
    expect(due10Tola.zakatDue).toBe(97238.75);

    const belowNisab = calculateZakat({
      cashInHand: 10000,
      bankSavings: 0,
      goldUnit: "tola",
      goldQuantity: 0,
      goldRatePerTola: rate,
      silverUnit: "tola",
      silverQuantity: 0,
      silverRatePerTola: 4798,
      businessStock: 0,
      investments: 0,
      debtsToDeduct: 0,
    });
    expect(belowNisab.isZakatDue).toBe(false);
    expect(belowNisab.zakatDue).toBe(0);
  });
});
