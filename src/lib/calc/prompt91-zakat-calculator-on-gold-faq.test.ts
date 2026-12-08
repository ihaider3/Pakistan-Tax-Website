import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { zakatPageContent } from "@/content/calc/zakat";
import { calculateZakat } from "./zakat";
import { roundToPaisa } from "./money";

const rootDir = process.cwd();

const EXPECTED_QUESTION = "How does this zakat calculator on gold work?";
const EXPECTED_EN_ANSWER =
  "Enter the weight of gold you own (in tola or grams) in the gold field above and this page values it at today's gold rate shown on this page. Zakat on gold is 2.5% of the gold's value, and it is only due when your total zakatable wealth reaches the nisab — the silver nisab of 52.5 tola for mixed wealth, or 7.5 tola of gold if gold is all you hold — and a full lunar year (hawl) has passed over it. For example only: 10 tola of gold valued at an example rate of Rs 400,000 per tola is worth Rs 4,000,000, so the Zakat on that gold would be 2.5% of Rs 4,000,000 = Rs 100,000 if Zakat is due. The rate on this page is the latest international spot rate, not the Sarafa official rate — if your jeweller's rate is different, value your gold at that rate instead. This is guidance only; confirm with a qualified Mufti or scholar before acting.";
const EXPECTED_ROMAN_ANSWER =
  "Upar gold wale khane mein apne gold ka wazan (tola ya gram mein) likhein, ye page usay aaj ke gold rate par value karega jo isi page par dikh raha hai. Gold par Zakat uski value ka 2.5% hota hai, aur ye sirf tab wajib hota hai jab aapki kul zakatable daulat nisab tak pohanch jaye — mixed wealth ke liye chandi ka nisab 52.5 tola, ya agar sirf gold hai to 7.5 tola gold — aur us par pura ek qamri saal (hawl) guzar jaye. Sirf misal ke tor par: 10 tola gold agar misali rate Rs 400,000 per tola ho to uski value Rs 4,000,000 banti hai, to us gold ki Zakat 2.5% of Rs 4,000,000 = Rs 100,000 hogi agar Zakat wajib ho. Is page ka rate latest international spot rate hai, Sarafa ka official rate nahi — agar aapke jeweller ka rate mukhtalif hai to gold ko usi rate par value karein. Ye sirf rehnumai hai; amal se pehle kisi mustanad Mufti ya aalim se tasdeeq kar lein.";

describe("Prompt 91 — Zakat FAQ: 'zakat calculator on gold'", () => {
  const zakatPageSrc = fs.readFileSync(
    path.join(rootDir, "src/app/zakat-calculator/page.tsx"),
    "utf-8"
  );
  const zakatLayoutSrc = fs.readFileSync(
    path.join(rootDir, "src/app/zakat-calculator/layout.tsx"),
    "utf-8"
  );

  it("keeps Title, Meta Description, Canonical, and H1 unchanged", () => {
    expect(zakatLayoutSrc).toContain(
      'title: "Zakat Calculator Pakistan — Nisab 2026 | CalculationHub"'
    );
    expect(zakatLayoutSrc).toContain(
      "Calculate 2.5% Zakat on cash, gold, silver and business assets with live Hanafi Nisab verification in Pakistan. 100% private, free, and instant breakdown."
    );
    expect(zakatLayoutSrc).toContain("canonical: `${siteUrl}/zakat-calculator`");
    expect(zakatPageContent.h1).toBe("Zakat Calculator Pakistan");
  });

  it("places exact bilingual FAQ next to 'What is the Zakat on gold per tola in Pakistan?'", () => {
    const p87Idx = zakatPageSrc.indexOf("What is the Zakat on gold per tola in Pakistan?");
    const p91Idx = zakatPageSrc.indexOf(EXPECTED_QUESTION);
    const silverIdx = zakatPageSrc.indexOf("How much Zakat is due on silver in Pakistan?");
    expect(p87Idx).toBeGreaterThan(-1);
    expect(p91Idx).toBeGreaterThan(p87Idx);
    expect(silverIdx).toBeGreaterThan(p91Idx);

    expect(zakatPageSrc).toContain(EXPECTED_EN_ANSWER);
    expect(zakatPageSrc).toContain(EXPECTED_ROMAN_ANSWER);
  });

  it("keeps P87 per-tola FAQ and P88 Sarafa disclosure intact", () => {
    expect(zakatPageSrc).toContain("Today&apos;s gold price in Pakistan:");
    expect(zakatPageSrc).toContain("Pakistan's local Sarafa market rate can be different");
    expect(zakatPageSrc).toContain("Pakistan ke local Sarafa market ka rate is se mukhtalif");
  });

  it("computes Zakat dynamically from entered gold weight and rate (TRAP 3 tola vs 10 tola example)", () => {
    const sampleRate = 392000;
    const silverRate = 4800;

    // 10 tola gold meets gold nisab -> 2.5% * 10 * sampleRate
    const r10 = calculateZakat({
      cashInHand: 0,
      bankSavings: 0,
      goldUnit: "tola",
      goldQuantity: 10,
      goldRatePerTola: sampleRate,
      silverUnit: "tola",
      silverQuantity: 0,
      silverRatePerTola: silverRate,
      businessStock: 0,
      investments: 0,
      debtsToDeduct: 0,
    });
    expect(r10.isZakatDue).toBe(true);
    expect(r10.zakatDue).toBe(roundToPaisa(10 * sampleRate * 0.025));

    // TRAP: 3 tola gold + cash exceeding silver nisab -> 2.5% of actual total (not FAQ's Rs 100,000 example)
    const r3 = calculateZakat({
      cashInHand: 300000,
      bankSavings: 0,
      goldUnit: "tola",
      goldQuantity: 3,
      goldRatePerTola: sampleRate,
      silverUnit: "tola",
      silverQuantity: 0,
      silverRatePerTola: silverRate,
      businessStock: 0,
      investments: 0,
      debtsToDeduct: 0,
    });
    expect(r3.isZakatDue).toBe(true);
    expect(r3.goldValue).toBe(3 * sampleRate);
    expect(r3.zakatDue).toBe(roundToPaisa((300000 + 3 * sampleRate) * 0.025));
    expect(r3.zakatDue).not.toBe(100000);
  });
});
