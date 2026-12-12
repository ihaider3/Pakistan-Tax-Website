import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { propertyPageContent } from "@/content/calc/property";
import { calculatePropertyTax } from "./property";

const EXPECTED_QUESTION =
  "Does this property tax calculator work for Punjab and Lahore property?";
const EXPECTED_EN_ANSWER =
  "Yes — this page works as a property tax calculator Punjab and property tax calculator Lahore for the federal FBR advance taxes, because sections 236C (seller) and 236K (buyer) apply at the same rates all over Pakistan, including Punjab and Lahore: filer seller 2.75%, non-filer seller 11.5%; filer buyer 1.25%, non-filer buyer 10.5% to 18.5% depending on property value. Enter the property value (FBR valuation or sale price, whichever is higher) and select filer or non-filer for each side. Provincial charges such as Punjab stamp duty, registration fee and Capital Value Tax (CVT) are separate, vary by province and district, and are NOT included in this calculator — confirm those with your local sub-registrar office before registration.";
const EXPECTED_ROMAN_ANSWER =
  "Ji haan — ye page property tax calculator Punjab aur property tax calculator Lahore ke tor par federal FBR advance tax ke liye kaam karta hai, kyunke section 236C (seller) aur 236K (buyer) ke rates poore Pakistan mein ek jaisay hain, Punjab aur Lahore samait: filer seller 2.75%, non-filer seller 11.5%; filer buyer 1.25%, non-filer buyer property value ke hisab se 10.5% se 18.5%. Property value likhein (FBR valuation ya sale price, jo zyada ho) aur dono taraf filer ya non-filer select karein. Punjab stamp duty, registration fee aur Capital Value Tax (CVT) jaisay provincial charges alag hain, har soobay aur district mein mukhtalif hotay hain, aur is calculator mein shamil NAHI hain — registration se pehle apne local sub-registrar office se confirm kar lein.";

describe("Prompt 95 — Property FAQ: 'property tax calculator Punjab / Lahore'", () => {
  it("keeps title, meta description, canonical, and H1 unchanged", () => {
    const layoutSrc = fs.readFileSync(
      path.join(process.cwd(), "src/app/property-tax-calculator/layout.tsx"),
      "utf-8"
    );
    expect(layoutSrc).toContain(
      'title: "Property Tax Calculator Pakistan 236C 236K | CalculationHub"'
    );
    expect(layoutSrc).toContain(
      '"Calculate Pakistan property advance tax under Sections 236C and 236K for buyers and sellers. Compare Filer vs Non-Filer tax and savings instantly in Pakistan."'
    );
    expect(layoutSrc).toContain("canonical: `${siteUrl}/property-tax-calculator`");
    expect(propertyPageContent.h1).toBe("Property Transfer Tax Calculator (236C + 236K)");
  });

  it("includes exact English & Roman Urdu Punjab/Lahore FAQ without invented stamp-duty/CVT percentages", () => {
    const added = propertyPageContent.faqs[7];
    expect(added.question).toBe(EXPECTED_QUESTION);
    expect(added.answer).toBe(EXPECTED_EN_ANSWER);

    const pageSrc = fs.readFileSync(
      path.join(process.cwd(), "src/app/property-tax-calculator/page.tsx"),
      "utf-8"
    );
    expect(pageSrc).toContain(EXPECTED_QUESTION);
    expect(pageSrc).toContain(EXPECTED_ROMAN_ANSWER);
    expect(pageSrc).toContain("Provincial stamp duty, registration fees, and Capital Value Tax (CVT)");

    // Ensure no percentage figure appears in a stamp-duty/CVT clause
    expect(added.answer).not.toMatch(/stamp duty[^.]*\d+%/i);
    expect(added.answer).not.toMatch(/CVT[^.]*\d+%/i);
  });

  it("computes exact 236C/236K values for filer Rs 10M and TRAP non-filer Rs 37.5M", () => {
    const filerSeller = calculatePropertyTax(10000000, "sell", "filer");
    const filerBuyer = calculatePropertyTax(10000000, "buy", "filer");
    expect(filerSeller.taxAmount).toBe(275000);
    expect(filerBuyer.taxAmount).toBe(125000);

    const nonFilerSeller = calculatePropertyTax(37500000, "sell", "non-filer");
    const nonFilerBuyer = calculatePropertyTax(37500000, "buy", "non-filer");
    expect(nonFilerSeller.taxAmount).toBe(4312500);
    expect(nonFilerBuyer.taxAmount).toBe(3937500);
  });
});
