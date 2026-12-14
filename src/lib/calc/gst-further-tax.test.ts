import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { calculateGst } from "./gst";
import { gstPageContent } from "@/content/calc/gst";
import { buildGstSummaryData } from "@/lib/summary/builders";
import { buildWhatsAppText } from "@/lib/summary";

describe("GST Page — 4% Further Tax for Unregistered Buyers (Sales Tax Act 1990 s.3(1A))", () => {
  it("Row 1: Add, Rs 100,000, toggle OFF -> GST Rs 18,000, Total Rs 118,000", () => {
    const res = calculateGst(100000, "add", 18, false);
    expect(res.baseAmount).toBe(100000);
    expect(res.gstAmount).toBe(18000);
    expect(res.furtherTaxApplied).toBe(false);
    expect(res.furtherTaxAmount).toBe(0);
    expect(res.totalAmount).toBe(118000);
  });

  it("Row 2: Add, Rs 50,000, toggle ON -> GST Rs 9,000, Further tax Rs 2,000, Total Rs 61,000", () => {
    const res = calculateGst(50000, "add", 18, true);
    expect(res.baseAmount).toBe(50000);
    expect(res.gstAmount).toBe(9000);
    expect(res.furtherTaxApplied).toBe(true);
    expect(res.furtherTaxAmount).toBe(2000);
    expect(res.totalAmount).toBe(61000);
  });

  it("Row 3: Remove, Rs 61,000 inclusive, toggle ON -> Before tax Rs 50,000, GST Rs 9,000, Further tax Rs 2,000", () => {
    const res = calculateGst(61000, "remove", 18, true);
    expect(res.baseAmount).toBe(50000);
    expect(res.gstAmount).toBe(9000);
    expect(res.furtherTaxAmount).toBe(2000);
    expect(res.baseAmount + res.gstAmount + res.furtherTaxAmount).toBe(61000);
  });

  it("Row 3b (integer paisa precision): Remove on arbitrary Rs 100,000 inclusive, toggle ON adds up exactly", () => {
    const res = calculateGst(100000, "remove", 18, true);
    expect(
      Math.round((res.baseAmount + res.gstAmount + res.furtherTaxAmount) * 100)
    ).toBe(10000000);
  });

  it("Row 4: Remove, Rs 118,000 inclusive, toggle OFF -> Before tax Rs 100,000, GST Rs 18,000", () => {
    const res = calculateGst(118000, "remove", 18, false);
    expect(res.baseAmount).toBe(100000);
    expect(res.gstAmount).toBe(18000);
    expect(res.furtherTaxAmount).toBe(0);
  });

  it("Row 5 (TRAP): Add, Rs 37,500, toggle ON -> GST Rs 6,750, Further tax Rs 1,500, Total Rs 45,750", () => {
    const res = calculateGst(37500, "add", 18, true);
    expect(res.baseAmount).toBe(37500);
    expect(res.gstAmount).toBe(6750);
    expect(res.furtherTaxAmount).toBe(1500);
    expect(res.totalAmount).toBe(45750);
  });

  it("Row 6: Add, Rs 100,000, custom rate 5%, toggle ON -> GST Rs 5,000, Further tax Rs 4,000, Total Rs 109,000", () => {
    const res = calculateGst(100000, "add", 5, true);
    expect(res.baseAmount).toBe(100000);
    expect(res.gstAmount).toBe(5000);
    expect(res.furtherTaxAmount).toBe(4000);
    expect(res.totalAmount).toBe(109000);
  });

  it("Row 7: Toggle ON then OFF on Rs 50,000 Add returns to GST Rs 9,000, Total Rs 59,000, no further tax", () => {
    const onRes = calculateGst(50000, "add", 18, true);
    expect(onRes.totalAmount).toBe(61000);
    const offRes = calculateGst(50000, "add", 18, false);
    expect(offRes.gstAmount).toBe(9000);
    expect(offRes.furtherTaxAmount).toBe(0);
    expect(offRes.furtherTaxApplied).toBe(false);
    expect(offRes.totalAmount).toBe(59000);
  });

  it("Copy summary includes Further Tax (4%) only when toggle ON and keeps GST rate unchanged", () => {
    const resOff = calculateGst(50000, "add", 18, false);
    const summaryOff = buildGstSummaryData({
      amountRaw: "50000",
      amountNum: 50000,
      mode: "add",
      ratePercent: 18,
      result: resOff,
      language: "en",
    });
    const textOff = buildWhatsAppText(summaryOff, "en");
    expect(textOff).not.toContain("Further Tax");

    const resOn = calculateGst(50000, "add", 18, true);
    const summaryOn = buildGstSummaryData({
      amountRaw: "50000",
      amountNum: 50000,
      mode: "add",
      ratePercent: 18,
      result: resOn,
      language: "en",
    });
    const textOn = buildWhatsAppText(summaryOn, "en");
    expect(summaryOn.rateValue).toBe("18%");
    expect(textOn).toContain("Further Tax (4%): Rs 2,000");
    expect(textOn).not.toContain("22%");
  });

  it("FAQ #8 matches exact wording, preserves all 7 existing FAQs, and leaves title/meta/H1 untouched", () => {
    const layoutSrc = fs.readFileSync(
      path.join(process.cwd(), "src/app/gst-calculator/layout.tsx"),
      "utf-8"
    );
    expect(layoutSrc).toContain('title: "GST Calculator Pakistan — 18% Sales Tax | CalculationHub"');
    expect(layoutSrc).toContain(
      "Free GST calculator Pakistan — add or remove 18% sales tax from any amount with this sales tax calculator."
    );
    expect(gstPageContent.h1).toBe("GST Calculator Pakistan (18%)");

    expect(gstPageContent.faqs).toHaveLength(8);
    const furtherFaq = gstPageContent.faqs[7];
    expect(furtherFaq.question).toBe("What is the 4% further tax on GST in Pakistan?");
    expect(furtherFaq.answer).toBe(
      'When a registered seller supplies taxable goods to a buyer who has no sales tax registration number or is not an active taxpayer, section 3(1A) of the Sales Tax Act 1990 adds a further tax of 4% of the value (excluding tax) on top of the standard 18% GST — so the total becomes 22% of the value before tax. Example: goods worth Rs 50,000 before tax cost Rs 61,000 (Rs 9,000 GST + Rs 2,000 further tax). Tick the "unregistered buyer" box in the calculator above to include it. It does not apply when the buyer is registered and active.'
    );
  });
});
