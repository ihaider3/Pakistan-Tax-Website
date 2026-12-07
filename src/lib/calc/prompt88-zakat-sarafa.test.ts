import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { calculateZakat } from "./zakat";
import { zakatPageContent } from "@/content/calc/zakat";

const rootDir = process.cwd();

describe("Prompt 88 — Zakat Sarafa disclosure & international spot wording", () => {
  const zakatPageSrc = fs.readFileSync(
    path.join(rootDir, "src/app/zakat-calculator/page.tsx"),
    "utf-8"
  );
  const zakatLayoutSrc = fs.readFileSync(
    path.join(rootDir, "src/app/zakat-calculator/layout.tsx"),
    "utf-8"
  );
  const zakatContentSrc = fs.readFileSync(
    path.join(rootDir, "src/content/calc/zakat.ts"),
    "utf-8"
  );

  const enNote =
    "Note: These rates are converted from the international spot price at the USD/PKR exchange rate. Pakistan's local Sarafa market rate can be different (usually higher), so your local jeweller's rate may not match the rate shown here.";
  const romanNote =
    "Note: Ye rates international spot price se USD/PKR rate par convert kiye gaye hain. Pakistan ke local Sarafa market ka rate is se mukhtalif (aam tor par zyada) ho sakta hai, is liye aap ke local jeweller ka rate yahan dikhaye gaye rate se match na kare to ye normal hai.";

  it("Test 1: keeps title, meta description, and H1 unchanged", () => {
    expect(zakatLayoutSrc).toContain(
      'title: "Zakat Calculator Pakistan — Nisab 2026 | CalculationHub"'
    );
    expect(zakatLayoutSrc).toContain(
      "Calculate 2.5% Zakat on cash, gold, silver and business assets with live Hanafi Nisab verification in Pakistan. 100% private, free, and instant breakdown."
    );
    expect(zakatPageContent.h1).toBe("Zakat Calculator Pakistan");
  });

  it("Test 2 & 3: adds exact English and Roman Urdu Sarafa disclosures once directly under Source box", () => {
    expect(zakatPageSrc.split(enNote).length - 1).toBe(1);
    expect(zakatPageSrc.split(romanNote).length - 1).toBe(1);
    const sourceIdx = zakatPageSrc.lastIndexOf("Source: gold-api.com + open.er-api.com");
    const noteIdx = zakatPageSrc.indexOf(enNote);
    expect(sourceIdx).toBeGreaterThan(-1);
    expect(noteIdx).toBeGreaterThan(sourceIdx);
  });

  it("Test 4: softens 'always the latest market rates' to 'always the latest international spot rates'", () => {
    expect(zakatPageSrc).toContain("always the latest international spot rates");
    expect(zakatContentSrc).toContain("always the latest international spot rates");
    expect(zakatPageSrc.toLowerCase()).not.toContain("always the latest market rates");
    expect(zakatContentSrc.toLowerCase()).not.toContain("always the latest market rates");
  });

  it("Test 5 (TRAP): does not hardcode prompt sample figures (390,543 or 399,336 or 265,440)", () => {
    expect(zakatPageSrc).not.toContain("390,543");
    expect(zakatPageSrc).not.toContain("390543");
    expect(zakatPageSrc).not.toContain("399,336");
    expect(zakatPageSrc).not.toContain("399336");
    expect(zakatPageSrc).not.toContain("265,440");
  });

  it("Test 6 & 7: smoke test cash Rs 500,000 -> Rs 12,500 and Rs 100,000 -> Rs 0; preserves P87 FAQ/label", () => {
    const due500k = calculateZakat({
      cashInHand: 500000,
      bankSavings: 0,
      goldUnit: "tola",
      goldQuantity: 0,
      goldRatePerTola: 390543,
      silverUnit: "tola",
      silverQuantity: 0,
      silverRatePerTola: 4734,
      businessStock: 0,
      investments: 0,
      debtsToDeduct: 0,
    });
    expect(due500k.isZakatDue).toBe(true);
    expect(due500k.zakatDue).toBe(12500);

    const below100k = calculateZakat({
      cashInHand: 100000,
      bankSavings: 0,
      goldUnit: "tola",
      goldQuantity: 0,
      goldRatePerTola: 390543,
      silverUnit: "tola",
      silverQuantity: 0,
      silverRatePerTola: 4734,
      businessStock: 0,
      investments: 0,
      debtsToDeduct: 0,
    });
    expect(below100k.isZakatDue).toBe(false);
    expect(below100k.zakatDue).toBe(0);

    expect(zakatPageSrc).toContain("What is the Zakat on gold per tola in Pakistan?");
    expect(zakatPageSrc).toContain("Today&apos;s gold price in Pakistan:");
  });
});
