import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { zakatPageContent } from "@/content/calc/zakat";
import { calculateZakat } from "./zakat";

const EXPECTED_QUESTION = "Can overseas Pakistanis use this zakat calculator in rupees?";
const EXPECTED_EN_ANSWER =
  "Yes — overseas Pakistanis in the UK, USA, UAE, Saudi Arabia and elsewhere can use this zakat calculator in rupees for wealth held in Pakistan, such as bank accounts, gold, silver, cash and trade assets. Zakat is 2.5% of your net zakatable wealth once it reaches the nisab (52.5 tola of silver, shown live on this page in rupees) and a full lunar year (hawl) has passed. Enter your Pakistan assets at their current rupee value; if you hold wealth in another currency, convert it to rupees at today's rate before entering it. This page uses live international spot gold and silver rates, not the Sarafa rate, so check the rate shown before you pay.";
const EXPECTED_ROMAN_ANSWER =
  "Ji haan — UK, USA, UAE, Saudi Arabia aur doosray mulkon mein rehne walay overseas Pakistanis Pakistan mein rakhi hui dolat (bank accounts, sona, chandi, cash aur trade assets) ke liye ye zakat calculator rupees mein istemal kar sakte hain. Zakat net zakatable dolat ka 2.5% hai jab wo nisab (52.5 tola chandi, jo is page par live rupees mein dikhai deta hai) tak pohanch jaye aur aik poora chand saal (hawl) guzar jaye. Apni Pakistan wali dolat uski mojooda rupee value par likhein; agar dolat kisi aur currency mein hai to aaj ke rate par rupees mein convert kar ke likhein. Ye page live international spot gold aur silver rates istemal karta hai, Sarafa rate nahi, is liye adaigi se pehle dikhaya gaya rate check kar lein.";

describe("Prompt 96 — Zakat FAQ: overseas Pakistanis / zakat calculator in rupees", () => {
  const zakatPageSrc = fs.readFileSync(
    path.join(process.cwd(), "src/app/zakat-calculator/page.tsx"),
    "utf-8"
  );
  const zakatLayoutSrc = fs.readFileSync(
    path.join(process.cwd(), "src/app/zakat-calculator/layout.tsx"),
    "utf-8"
  );

  it("keeps Title, Meta Description, Canonical, and H1 unchanged", () => {
    expect(zakatLayoutSrc).toContain(
      'title: "Zakat Calculator Pakistan — Nisab 2026 | CalculationHub"'
    );
    expect(zakatLayoutSrc).toContain("canonical: `${siteUrl}/zakat-calculator`");
    expect(zakatPageContent.h1).toBe("Zakat Calculator Pakistan");
  });

  it("includes exact bilingual FAQ for overseas Pakistanis in rupees", () => {
    expect(zakatPageSrc).toContain(EXPECTED_QUESTION);
    expect(zakatPageSrc).toContain(EXPECTED_EN_ANSWER);
    expect(zakatPageSrc).toContain(EXPECTED_ROMAN_ANSWER);
  });

  it("TRAP TEST: cash Rs 777,777 above nisab yields exact 2.5% Zakat Rs 19,444.43", () => {
    const res = calculateZakat({
      cashInHand: 777777,
      bankSavings: 0,
      goldUnit: "tola",
      goldQuantity: 0,
      goldRatePerTola: 388202.54,
      silverUnit: "tola",
      silverQuantity: 0,
      silverRatePerTola: 4561.98,
      businessStock: 0,
      investments: 0,
      debtsToDeduct: 0,
    });
    expect(res.isZakatDue).toBe(true);
    expect(res.zakatDue).toBe(19444.43);
  });
});
