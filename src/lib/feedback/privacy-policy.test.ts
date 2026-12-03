import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { calculateZakat } from "@/lib/calc/zakat";
import ratesData from "@/data/rates.json";

const rootDir = process.cwd();
const readSrc = (rel: string) => fs.readFileSync(path.join(rootDir, rel), "utf-8");

describe("Prompt 86 — Privacy Policy Accuracy & Rates Integrity", () => {
  const privacySrc = readSrc("src/app/privacy-policy/page.tsx");
  const headerSrc = readSrc("src/components/Header.tsx");
  const footerSrc = readSrc("src/components/Footer.tsx");
  const aboutSrc = readSrc("src/app/about/page.tsx");

  it("removes all false 'Zero server storage', 'no database, and no cookies', and 'no backend database' claims across Privacy, Header, Footer, and About", () => {
    for (const content of [privacySrc, headerSrc, footerSrc, aboutSrc]) {
      expect(content.toLowerCase()).not.toContain("zero server storage");
      expect(content.toLowerCase()).not.toContain("no backend database");
      expect(content.toLowerCase()).not.toContain("no database, and no cookies");
    }
  });

  it("keeps Title and H1 unchanged and updates meta, og, and twitter descriptions accurately", () => {
    const expectedDesc =
      "Your calculator inputs never leave your device — computed on your phone or browser, never sent to our servers. Feedback you choose to send is stored so we can read it; anonymous visit counts help us improve the site.";
    expect(privacySrc).toContain('title: "Privacy Policy — CalculationHub | 100% Client-Side"');
    expect(privacySrc).toContain("Your Numbers Never Leave Your Device");
    expect(privacySrc.split(expectedDesc).length - 1).toBe(3);
  });

  it("discloses on-device localStorage history, Supabase/Resend feedback, POST /api/track 90-day retention, live rate APIs, and AdSense/Adsterra cookies", () => {
    expect(privacySrc).toContain("What Stays on Your Device");
    expect(privacySrc).toContain("1. Your Calculator Inputs Stay on Your Device");
    expect(privacySrc).toContain("maximum 10");
    expect(privacySrc).toContain("per-row delete option and a Clear button");
    expect(privacySrc).toContain("2. What We Do Store");
    expect(privacySrc).toContain("Supabase");
    expect(privacySrc).toContain("Resend");
    expect(privacySrc).toContain("POST /api/track");
    expect(privacySrc).toContain("90 days");
    expect(privacySrc).toContain("Google AdSense, Adsterra");
    expect(privacySrc).toContain("3. No Account Registration or Login");
  });

  it("retains public/data/rates.json since workflows and SW reference it, and Zakat Rs 500,000 -> Rs 12,500", () => {
    expect(fs.existsSync(path.join(rootDir, "public/data/rates.json"))).toBe(true);
    const res = calculateZakat({
      cashInHand: 500000,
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
    expect(res.zakatDue).toBe(12500);
  });
});
