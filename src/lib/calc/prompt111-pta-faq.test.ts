import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { ptaPageContent } from "@/content/calc/pta";
import { calculatePtaTax } from "./pta";

const EXPECTED_Q = "How to check PTA tax on mobile? (PTA tax check online)";
const EXPECTED_LEAD =
  "For a PTA tax check online, first estimate the amount with this calculator, then confirm the final payable figure on PTA's DIRBS system at dirbs.pta.gov.pk, by dialling *8484#, or by sending your IMEI by SMS to 8484 — the DIRBS PSID amount is the final one.";

describe("P111 — PTA page FAQ: PTA tax check online", () => {
  const ptaLayoutSrc = fs.readFileSync(
    path.join(process.cwd(), "src/app/pta-tax-calculator/layout.tsx"),
    "utf-8"
  );
  const ptaPageSrc = fs.readFileSync(
    path.join(process.cwd(), "src/app/pta-tax-calculator/page.tsx"),
    "utf-8"
  );

  it("keeps Title, Canonical, and H1 unchanged", () => {
    expect(ptaLayoutSrc).toContain(
      'const ptaTitle = "PTA Tax Calculator Pakistan 2026-27 — Mobile Phone Tax | CalculationHub";'
    );
    expect(ptaLayoutSrc).toContain("canonical: `${siteUrl}/pta-tax-calculator`");
    expect(ptaPageContent.h1).toBe("PTA Tax Calculator Pakistan");
  });

  it("extends P100 check FAQ with exact 'PTA tax check online' wording and adds no P102 duplicate", () => {
    const faq = ptaPageContent.faqs.find((f) => f.question === EXPECTED_Q);
    expect(faq).toBeDefined();
    expect(faq?.answer.startsWith(EXPECTED_LEAD)).toBe(true);
    expect(ptaPageContent.faqs).toHaveLength(6);
    expect(ptaPageSrc.toLowerCase()).not.toContain("pta tax calculator by imei");
    expect(ptaPageContent.faqs.map((f) => f.answer).join(" ").toLowerCase()).not.toContain(
      "pta tax calculator by imei"
    );
  });

  it("preserves PTA calculation unchanged for USD 300 @ Rs 280 CNIC Filer (Rs 28,274) and Passport (Rs 27,304)", () => {
    const cnicFiler = calculatePtaTax(300, 280, "cnic", "filer");
    expect(cnicFiler.regulatoryDuty).toBe(8800);
    expect(cnicFiler.salesTax).toBe(16704);
    expect(cnicFiler.handsetLevy).toBe(1800);
    expect(cnicFiler.incomeTax).toBe(970);
    expect(cnicFiler.totalTax).toBe(28274);

    const passport = calculatePtaTax(300, 280, "passport", "filer");
    expect(passport.incomeTax).toBe(0);
    expect(passport.totalTax).toBe(27304);
  });
});
