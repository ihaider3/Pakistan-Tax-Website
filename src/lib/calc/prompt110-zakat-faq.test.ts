import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { zakatPageContent } from "@/content/calc/zakat";
import { calculateZakat } from "./zakat";
import ratesData from "@/data/rates.json";

const EXPECTED_Q = "How to calculate Zakat? (nisab calculator guide)";
const EXPECTED_EN_A =
  "To calculate Zakat, add your cash, bank savings, gold, silver, business stock and investments, subtract deductible debts, and compare the net wealth with the nisab. This page works as a nisab calculator as well: the silver nisab is 52.5 tola (612.36g) and the gold nisab is 7.5 tola (87.48g), valued at today's live gold and silver rates shown on this page. If your net wealth is at or above the nisab and one full lunar year (hawl) has passed, Zakat due is 2.5% of the net wealth. The rates used here are international spot rates converted to rupees, not Sarafa rates, so check the rate shown before you pay. This is guidance only; confirm with a qualified Mufti or scholar before acting.";

describe("P110 — Zakat FAQ: How to calculate Zakat? + nisab calculator", () => {
  const zakatPageSrc = fs.readFileSync(
    path.join(process.cwd(), "src/app/zakat-calculator/page.tsx"),
    "utf-8"
  );
  const zakatLayoutSrc = fs.readFileSync(
    path.join(process.cwd(), "src/app/zakat-calculator/layout.tsx"),
    "utf-8"
  );

  it("keeps Title, Canonical, and H1 unchanged", () => {
    expect(zakatLayoutSrc).toContain(
      'title: "Zakat Calculator Pakistan — Nisab 2026 | CalculationHub"'
    );
    expect(zakatLayoutSrc).toContain("canonical: `${siteUrl}/zakat-calculator`");
    expect(zakatPageContent.h1).toBe("Zakat Calculator Pakistan");
  });

  it("includes the exact P110 FAQ without hardcoding rupee figures", () => {
    expect(zakatPageSrc).toContain(EXPECTED_Q);
    expect(zakatPageSrc).toContain(EXPECTED_EN_A);
    expect(EXPECTED_EN_A).not.toMatch(/\bRs\b|\bPKR\b/);
  });

  it("keeps Zakat calculation formula identical (cash Rs 500,000 + gold 2 tola - debts Rs 100,000)", () => {
    const res = calculateZakat({
      cashInHand: 500000,
      bankSavings: 0,
      goldUnit: "tola",
      goldQuantity: 2,
      goldRatePerTola: ratesData.goldPerTolaPKR,
      silverUnit: "tola",
      silverQuantity: 0,
      silverRatePerTola: ratesData.silverPerTolaPKR,
      businessStock: 0,
      investments: 0,
      debtsToDeduct: 100000,
    });
    const expectedNet = 500000 + 2 * ratesData.goldPerTolaPKR - 100000;
    expect(res.netZakatableWealth).toBeCloseTo(expectedNet, 2);
    expect(res.isZakatDue).toBe(true);
    expect(res.zakatDue).toBeCloseTo(expectedNet * 0.025, 2);
  });

  it("shows 'Zakat Not Due — below nisab' and Rs 0 when below nisab", () => {
    const res = calculateZakat({
      cashInHand: 50000,
      bankSavings: 0,
      goldUnit: "tola",
      goldQuantity: 0,
      goldRatePerTola: ratesData.goldPerTolaPKR,
      silverUnit: "tola",
      silverQuantity: 0,
      silverRatePerTola: ratesData.silverPerTolaPKR,
      businessStock: 0,
      investments: 0,
      debtsToDeduct: 0,
    });
    expect(res.isZakatDue).toBe(false);
    expect(res.zakatDue).toBe(0);
    expect(res.statusLabel).toBe("Zakat Not Due — below nisab");
  });
});
