"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import CalculatorShell from "@/components/CalculatorShell";
import MoneyInput from "@/components/MoneyInput";
import Toggle, { ToggleOption } from "@/components/Toggle";
import ResultPanel, { SecondaryResult } from "@/components/ResultPanel";
import ExplanationBox from "@/components/ExplanationBox";
import BreakdownTable, { BreakdownColumn, BreakdownRow } from "@/components/BreakdownTable";
import LazyPrintReport from "@/components/LazyPrintReport";
import { salaryPageContent } from "@/content/calc/salary";
import { calculateSalaryTax, SalaryTaxResult } from "@/lib/calc/salary";
import { salaryRates2026_27 } from "@/lib/rates/salary-2026-27";
import { salaryRates2025_26 } from "@/lib/rates/salary-2025-26";
import { formatRupees, formatPercentage } from "@/lib/calc/money";
import { useExplanationLang } from "@/components/LanguageContext";
import { buildSalarySummaryData } from "@/lib/summary/builders";
import { buildWhatsAppText } from "@/lib/summary";
import CalculatorHistory from "@/components/LazyCalculatorHistory";
import { useCalculatorHistory } from "@/lib/history/useCalculatorHistory";

type SalaryFrequency = "monthly" | "annual";
type TaxYear = "2026-27" | "2025-26";

interface SalaryInputs {
  salaryRaw: string;
  salaryNum: number;
  frequency: SalaryFrequency;
  taxYear: TaxYear;
}

export default function SalaryTaxCalculatorPage() {
  const content = salaryPageContent;
  const { lang } = useExplanationLang();

  const [frequency, setFrequency] = useState<SalaryFrequency>("monthly");
  const [taxYear, setTaxYear] = useState<TaxYear>("2026-27");
  const [salaryRaw, setSalaryRaw] = useState<string>("");
  const [salaryNum, setSalaryNum] = useState<number>(0);
  const [isValid, setIsValid] = useState<boolean>(true);

  const { history, recordCalculation, removeEntry, clearAll } =
    useCalculatorHistory<SalaryInputs>("salary");

  // Dynamic document title based on tax year selection
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (taxYear === "2025-26") {
      document.title = "Salary Tax Calculator Pakistan 2025-26 | CalculationHub";
    } else {
      document.title = "Salary Tax Calculator Pakistan 2026-27 | CalculationHub";
    }
  }, [taxYear]);

  const frequencyOptions: ToggleOption<SalaryFrequency>[] = [
    { value: "monthly", label: "Monthly Gross Salary" },
    { value: "annual", label: "Annual Taxable Salary" },
  ];

  const taxYearOptions: ToggleOption<TaxYear>[] = [
    { value: "2026-27", label: "Tax Year 2026–27 (Current)", badge: "TY27" },
    { value: "2025-26", label: "Tax Year 2025–26 (Prior)", badge: "TY26" },
  ];

  const isBlank = salaryRaw.trim() === "";
  const result = useMemo(() => {
    if (isValid && !isBlank && salaryNum > 0) {
      return calculateSalaryTax(salaryNum, frequency, taxYear);
    }
    return null;
  }, [isValid, isBlank, salaryNum, frequency, taxYear]);

  // Handle salary input change
  const handleSalaryChange = (raw: string, numValue: number, valid: boolean) => {
    setSalaryRaw(raw);
    setSalaryNum(numValue);
    setIsValid(valid);
  };

  const handleReset = () => {
    setFrequency("monthly");
    setTaxYear("2026-27");
    setSalaryRaw("");
    setSalaryNum(0);
    setIsValid(true);
  };

  const handleExample = () => {
    setFrequency("monthly");
    setTaxYear("2026-27");
    setSalaryRaw("150000");
    setSalaryNum(150000);
    setIsValid(true);
  };

  const handleRestore = (saved: SalaryInputs) => {
    setFrequency(saved.frequency);
    setTaxYear(saved.taxYear);
    setSalaryRaw(saved.salaryRaw);
    setSalaryNum(saved.salaryNum);
    setIsValid(true);
  };

  // Record valid calculation into history (debounced)
  useEffect(() => {
    if (isValid && !isBlank && salaryNum > 0 && result) {
      const summary = `Salary Rs ${formatRupees(salaryNum, { prefix: false })}/${
        frequency === "monthly" ? "mo" : "yr"
      }${taxYear === "2025-26" ? " (TY2025-26)" : ""}`;
      const resultSummary = `Tax Rs ${formatRupees(
        frequency === "monthly" ? result.monthlyTax : result.annualTax,
        { prefix: false }
      )}`;
      recordCalculation({
        summary,
        resultSummary,
        inputs: {
          salaryRaw,
          salaryNum,
          frequency,
          taxYear,
        },
      });
    }
  }, [
    salaryRaw,
    salaryNum,
    frequency,
    taxYear,
    isValid,
    isBlank,
    result,
    recordCalculation,
  ]);

  // Switch frequency: converts amount smoothly
  const handleFrequencyChange = (newFreq: SalaryFrequency) => {
    if (newFreq !== frequency && salaryNum > 0) {
      if (newFreq === "annual") {
        const annualVal = salaryNum * 12;
        setSalaryNum(annualVal);
        setSalaryRaw(annualVal.toLocaleString("en-US"));
      } else {
        const monthlyVal = Math.round(salaryNum / 12);
        setSalaryNum(monthlyVal);
        setSalaryRaw(monthlyVal.toLocaleString("en-US"));
      }
    }
    setFrequency(newFreq);
  };

  // Secondary results for ResultPanel
  const secondaryResults: SecondaryResult[] = result
    ? [
        {
          label: "Annual Income Tax",
          value: formatRupees(result.annualTax),
          subtext: `Yearly deduction for ${taxYear}`,
        },
        {
          label: "Monthly Take-Home Pay",
          value: formatRupees(result.monthlyTakeHome),
          subtext: `Net cash in bank each month`,
          highlight: true,
        },
        {
          label: "Annual Take-Home Pay",
          value: formatRupees(result.annualTakeHome),
          subtext: `Total net earnings for the year`,
        },
        {
          label: "Effective Tax Rate",
          value: `${result.effectiveTaxRate}%`,
          subtext: `Overall tax on gross income`,
        },
      ]
    : [];

  const summaryData = useMemo(() => {
    return buildSalarySummaryData({
      salaryRaw,
      salaryNum,
      period: frequency,
      taxYear,
      result: result || calculateSalaryTax(0, frequency, taxYear),
      language: lang,
    });
  }, [salaryRaw, salaryNum, frequency, taxYear, result, lang]);

  const copySummaryText = useMemo(() => {
    return buildWhatsAppText(summaryData, lang);
  }, [summaryData, lang]);

  // Prepare Breakdown Table
  const breakdownColumns: BreakdownColumn[] = [
    { key: "slab", header: "Tax Slab Bracket" },
    { key: "rate", header: "Rate", align: "center" },
    { key: "taxable", header: "Taxable In Slab (PKR)", align: "right" },
    { key: "tax", header: "Tax For Slab (PKR)", align: "right" },
  ];

  const breakdownRows: BreakdownRow[] = result
    ? result.breakdown.map((item, idx) => ({
        id: idx,
        isHighlighted: item.taxableAmountInSlab > 0 && item.rate > 0,
        cells: {
          slab: (
            <div>
              <span className="font-semibold text-primary block">
                Slab {item.slabIndex}
              </span>
              <span className="text-xs text-appText-muted">{item.description}</span>
            </div>
          ),
          rate: (
            <span className="inline-block px-2 py-0.5 rounded bg-surface font-semibold text-xs text-primary">
              {item.rateLabel}
            </span>
          ),
          taxable: formatRupees(item.taxableAmountInSlab, { prefix: false }),
          tax: formatRupees(item.taxForSlab, { prefix: false, showPaisa: item.taxForSlab > 0 && item.taxForSlab < 1 }),
        },
      }))
    : [];

  const scopeBanner = (
    <div className="p-4 bg-gradient-to-r from-blue-50 via-slate-50 to-blue-50/50 border border-blue-200/80 rounded-xl text-xs text-blue-950 flex items-start gap-3 shadow-2xs">
      <div className="p-1.5 rounded-lg bg-blue-100/80 text-blue-700 shrink-0 mt-0.5">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <p className="leading-relaxed">
        <strong className="font-bold text-blue-900">Salaried Individuals Scope:</strong> Applicable only to individuals where salary income exceeds 75% of total taxable income (Section 149). Not for freelancers, sole proprietors, or corporate directors. For statutory derivation details, see our{" "}
        <Link href="/methodology" className="text-blue-700 font-semibold underline hover:text-blue-900">
          salary tax methodology
        </Link>
        , or calculate your{" "}
        <Link href="/zakat-calculator" className="text-blue-700 font-semibold underline hover:text-blue-900">
          annual Zakat
        </Link>
        .
      </p>
    </div>
  );

  const calculatorInputs = (
    <div className="space-y-4 md:space-y-5">
      {/* Scope Disclaimer Banner on desktop; moved into mobile context accordion below calculator on mobile */}
      <div className="hidden md:block">
        {scopeBanner}
      </div>

      {/* Frequency Toggle */}
      <Toggle<SalaryFrequency>
        label="Input Salary Frequency"
        options={frequencyOptions}
        value={frequency}
        onChange={handleFrequencyChange}
      />

      {/* Salary Input Header with Try an Example Button */}
      <div className="flex items-center justify-between pt-1">
        <span className="text-xs font-bold text-primary uppercase tracking-wider">Salary Details</span>
        <button
          type="button"
          onClick={handleExample}
          className="inline-flex items-center gap-1.5 min-h-[44px] md:min-h-0 px-3 py-2 md:px-2.5 md:py-1 text-xs font-bold text-accent bg-accent-soft hover:bg-teal-100/80 border border-accent/30 rounded-lg transition-all cursor-pointer shadow-2xs active:scale-98"
        >
          <span>💡</span>
          <span>{lang === "roman" ? "Example try karein" : "Try an example"}</span>
        </button>
      </div>

      {/* Salary Money Input */}
      <MoneyInput
        id="salary-input"
        label={
          frequency === "monthly"
            ? "Monthly Gross Salary — Mahana kul salary (tax se pehle)"
            : "Annual Taxable Salary — Salana kul salary (tax se pehle)"
        }
        value={salaryRaw}
        onChange={handleSalaryChange}
        placeholder={frequency === "monthly" ? "e.g. 150,000" : "e.g. 1,800,000"}
        hint="Enter gross taxable salary before tax deductions or provident fund — Mahana kul aamdani tax katne se pehle"
        unitLabel="PKR"
      />

      {/* Tax Year Selector */}
      <Toggle<TaxYear>
        label="Select Tax Year"
        options={taxYearOptions}
        value={taxYear}
        onChange={(val) => setTaxYear(val)}
      />

      {/* Prior Year Surcharge Note if relevant */}
      {result?.surchargeNote && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
          <strong>Tax Year 2025-26 Notice:</strong> {result.surchargeNote}
        </div>
      )}
    </div>
  );

  const footnoteText =
    taxYear === "2026-27"
      ? "Calculations follow Finance Act 2026 progressive slabs. Salaried surcharge is 0% in TY2027."
      : "Calculations follow Finance Act 2025 progressive slabs. Surcharge is 9% of tax on income exceeding Rs 10M under Section 4AB.";

  const resultPanel = (
    <ResultPanel
      title={`Salary Tax (${taxYear.replace("-", "\u2011")})`}
      mainLabel="Monthly Tax Deduction"
      mainValue={result ? formatRupees(result.monthlyTax) : "Rs 0"}
      mainSubtext={
        result
          ? result.monthlyTax === 0
            ? "Zero Tax (Income is within the tax-free Rs 600,000 slab)"
            : `Applied Slab: ${result.appliedSlabDescription}`
          : undefined
      }
      statusBadge={
        result
          ? {
              text: result.annualTax === 0 ? "Tax-Exempt Slab" : `Effective Tax Rate: ${result.effectiveTaxRate}%`,
              variant: result.annualTax === 0 ? "success" : "warning",
            }
          : undefined
      }
      secondaryResults={secondaryResults}
      copySummaryText={copySummaryText}
      isEmpty={isBlank || !isValid || !result}
      footnote={footnoteText}
      onReset={handleReset}
      onExample={handleExample}
    />
  );

  const hasDecimal = result ? (result.monthlySalary % 1 !== 0 || result.annualSalary % 1 !== 0) : false;
  const roundingNote = hasDecimal ? " (rounded to whole rupees for the result)" : "";

  const is26 = taxYear === "2026-27";
  const refEn = is26 ? (
    <p>
      <strong>Law:</strong> Income Tax Ordinance 2001, Section 149 — Salary. Finance Act 2026, FBR Withholding Tax Rate Card TY2027. First Rs 600,000 annual (Rs 50,000/month) is 0%. Salaried surcharge is 0% in TY2027.{" "}
      <Link href="/methodology" className="text-accent underline font-semibold hover:text-teal-700">
        Read detailed salary methodology &amp; slab rules →
      </Link>
    </p>
  ) : (
    <p>
      <strong>Law:</strong> Income Tax Ordinance 2001, Section 149 — Salary. Finance Act 2025, FBR Withholding Tax Rate Card TY2026. First Rs 600,000 annual (Rs 50,000/month) is 0%. Salaried surcharge in TY2026 is 9% of tax on income exceeding Rs 10,000,000 (Section 4AB).{" "}
      <Link href="/methodology" className="text-accent underline font-semibold hover:text-teal-700">
        Read salary tax methodology →
      </Link>
    </p>
  );

  const refRoman = is26 ? (
    <p>
      <strong>Qanoon:</strong> Income Tax Ordinance 2001, Section 149 — Salary. Finance Act 2026, FBR Withholding Tax Rate Card TY2027. Pehla Rs 600,000 salana (Rs 50,000/mahana) 0% hai. Salaried surcharge TY2027 mein 0% hai.{" "}
      <Link href="/methodology" className="text-accent underline font-semibold hover:text-teal-700">
        Salary tax ka mukammal tareeqa-e-kar (methodology) dekhein →
      </Link>
    </p>
  ) : (
    <p>
      <strong>Qanoon:</strong> Income Tax Ordinance 2001, Section 149 — Salary. Finance Act 2025, FBR Withholding Tax Rate Card TY2026. Pehla Rs 600,000 salana (Rs 50,000/mahana) 0% hai. Salaried surcharge TY2026 mein Rs 10M se zyada aamdani par tax ka 9% hai (Section 4AB).{" "}
      <Link href="/methodology" className="text-accent underline font-semibold hover:text-teal-700">
        Salary tax methodology parhein →
      </Link>
    </p>
  );

  const explanationBox = result ? (
    <ExplanationBox
      type="tax"
      romanUrduText={`Aap ne mahana tankhwah Rs ${formatRupees(result.monthlySalary, { prefix: false, showPaisaIfDecimal: true })} likhi. Is se salana tankhwah Rs ${formatRupees(result.annualSalary, { prefix: false, showPaisaIfDecimal: true })} banti hai. Tax Year ${taxYear} ke slab ${result.appliedSlabIndex} ke mutabiq: ${result.appliedSlabDescription}. Kul salana tax Rs ${formatRupees(result.annualTax, { prefix: false })}${roundingNote} banta hai, jo mahana Rs ${formatRupees(result.monthlyTax, { prefix: false })} hota hai. Is tarah aapki take-home tankhwah Rs ${formatRupees(result.monthlyTakeHome, { prefix: false })} mahana banti hai.`}
      englishText={`You entered a monthly salary of Rs ${formatRupees(result.monthlySalary, { prefix: false, showPaisaIfDecimal: true })}. That makes an annual salary of Rs ${formatRupees(result.annualSalary, { prefix: false, showPaisaIfDecimal: true })}. Under Tax Year ${taxYear} slab ${result.appliedSlabIndex}: ${result.appliedSlabDescription}. Total annual tax is Rs ${formatRupees(result.annualTax, { prefix: false })}${roundingNote}, which is Rs ${formatRupees(result.monthlyTax, { prefix: false })} per month. Your take-home salary is therefore Rs ${formatRupees(result.monthlyTakeHome, { prefix: false })} per month.`}
      referenceContentEn={refEn}
      referenceContentRoman={refRoman}
    />
  ) : null;

  const breakdownSection = result ? (
    <BreakdownTable
      title={`FBR Progressive Slab Math (${taxYear})`}
      subtitle="Each tax rate applies ONLY to the income within that specific slab bracket."
      columns={breakdownColumns}
      rows={breakdownRows}
      totalLabel="Total Annual Income Tax"
      totalValue={formatRupees(result.annualTax)}
    />
  ) : null;

  const is25 = taxYear === "2025-26";

  const dynamicContent = {
    ...content,
    h1: is25 ? "Salary Tax Calculator Pakistan 2025-26" : content.h1,
    intro: is25
      ? "Calculate your monthly tax withholding and take-home salary in Pakistan for Tax Year 2025-26 (1 July 2025 to 30 June 2026) based on official FBR progressive income tax slabs under Section 149."
      : content.intro,
    englishIntro: is25
      ? "This calculator works out the tax on your monthly salary using FBR's Tax Year 2025–26 slabs (6 progressive slabs, top rate 35% above Rs 4,100,000). If your annual salary is below Rs 600,000, no tax applies. Tax is charged slab by slab, and your take-home salary appears instantly."
      : content.englishIntro,
    romanUrduIntro: is25
      ? "Ye calculator aapki mahana tankhwah par FBR ke Tax Year 2025–26 ke slabs (6 progressive slabs, Rs 4,100,000 se upar 35% aakhri rate) ke mutabiq tax nikalta hai. Agar aapki salana tankhwah Rs 600,000 se kam hai, to koi tax nahi lagta. Tax slab ke hisab se lagta hai aur aapki take-home tankhwah foran samne aa jati hai."
      : content.romanUrduIntro,
    sourceDocument: is25
      ? "Finance Act 2025, FBR Withholding Tax Rate Card TY2026, Section 149"
      : content.sourceDocument,
    formulaTitle: is25
      ? "Progressive Income Tax Formula (Section 149, Finance Act 2025)"
      : content.formulaTitle,
    workedExample: {
      ...content.workedExample,
      title:
        taxYear === "2025-26"
          ? "Worked Example: Monthly Salary of Rs 150,000 (Annual: Rs 1,800,000) [Tax Year 2025-26]"
          : "Worked Example: Monthly Salary of Rs 150,000 (Annual: Rs 1,800,000)",
      description: `How FBR computes your tax slab by slab for Tax Year ${taxYear}:`,
    },
    faqs: content.faqs.map((faq) => {
      const romanAnswers: Record<string, string> = {
        "Is this an income tax calculator for Pakistan?":
          "Jee haan — yeh salary calculator dar-asl Pakistan mein tanhwah ki aamdani par lagne wala income tax nikalne ke liye hai. Yeh Income Tax Ordinance 2001 ke Section 149 ke teht employer (idara) tanhwah dete waqt kaat-ta hai, jiske liye is page par diye gaye TY2027 slabs (Finance Act 2026) istemal hotay hain. Upar apni mahana tankhwah darj karein to calculator aap ka mahana aur salana income tax khud dikha deta hai.",
        "How much tax is deducted from my salary every month in Pakistan?":
          "Aapka employer Income Tax Ordinance ke Section 149 ke teht Finance Act 2026 (Tax Year 2027) ke slabs istemal karte hue har mahine income tax kaat-ta hai. Maslan Rs 150,000 mahana tankhwah par mahana Rs 6,000 (salana Rs 72,000) aur Rs 100,000 mahana par sirf Rs 500 mahana tax kat-ta hai. Apni sahi deduction jan-ne ke liye upar apni mahana tankhwah darj karein.",
        "How is salary tax calculated for 2026-27?":
          "2026-27 ke liye salary tax Finance Act 2026 ke 8 slabs ke mutabiq lagta hai (1 July 2026 se nafiz): Rs 600,000 salana tak 0% tax, aur us se upar ke slabs par 1% se 35% tak tax jabke salaried surcharge khatam kar diya gaya hai. Maslan Rs 200,000 mahana tankhwah par tax Rs 13,000 mahana (Rs 156,000 salana) banta hai. Upar calculator har slab ki tafseel dikhata hai.",
        "Is this an income tax calculator for 2026-27?":
          "Jee haan. Ye page Pakistan mein salaried afraad ke liye income tax calculator 2026-27 ka kaam karta hai. Is mein FBR ke official salary slabs (Section 149, Finance Act 2026, Tax Year 2027) istemal hote hain — kul 8 slabs, aur saal ke Rs 600,000 tak koi tax nahi. Apni monthly gross salary likhein aur annual income tax, monthly tax deduction aur take-home pay foran dekhein. Misal ke tor par Rs 100,000 mahana salary (saal ke Rs 1,200,000) par saal ka tax Rs 6,000 banta hai, yani har mahine Rs 500 katte hain. Ye calculator sirf salary income ke liye hai — business, rental aur freelance income par alag rates lagte hain, wo yahan shamil nahi.",
        "Can I use this as an income tax calculator 2025-26 Pakistan?":
          "Ji haan. Ye page salary tax calculator 2025-26 Pakistan ke tor par bhi kaam karta hai aur current year ke liye bhi: upar Tax Year option mein 2025-26 select karein aur apni monthly ya annual gross salary likhein, calculator us saal ke salaried slabs laga kar 2025-26 ka tax, take-home pay aur slab breakdown dikha dega. Agar current year ki deduction chahiye to Tax Year 2026-27 par hi rehne dein. Dono saalon ke slabs mukhtalif hain, is liye payslip ya FBR notice se figures compare karne se pehle hamesha check kar lein ke konsa tax year select hai.",
      };
      if (lang === "roman" && romanAnswers[faq.question]) {
        return {
          question: faq.question,
          answer: romanAnswers[faq.question],
        };
      }
      return faq;
    }),
  };

  const activeSlabs = is25 ? salaryRates2025_26.slabs : salaryRates2026_27.slabs;
  const workedExampleSalaries = [50000, 100000, 150000, 200000, 300000] as const;

  const extraSection = (
    <section
      data-statutory="true"
      className="bg-white p-4 md:p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <span className="text-[11px] font-extrabold text-accent uppercase tracking-wider">
            FBR Rate Card ({is25 ? "TY2026 • Finance Act 2025" : "TY2027 • Finance Act 2026"})
          </span>
          <h2 className="text-base md:text-lg font-extrabold text-primary tracking-tight">
            {is25
              ? "Pakistan Salary Tax Slabs 2025-26 (Prior Year)"
              : "Pakistan Salary Tax Slabs 2026-27 & Monthly Worked Examples"}
          </h2>
        </div>
        <Link
          href="/methodology"
          prefetch={false}
          className="text-xs font-bold text-accent hover:underline shrink-0"
        >
          View statutory citations &amp; formulas →
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="overflow-x-auto rounded-xl border border-slate-200/80">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-surface text-primary border-b border-slate-200">
                <th className="py-2.5 px-3 font-bold">Annual Taxable Salary</th>
                <th className="py-2.5 px-3 font-bold text-right">Tax Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeSlabs.map((slab, idx) => (
                <tr key={idx} className="hover:bg-slate-50/70">
                  <td className="py-2 px-3 text-slate-700 font-medium">
                    {slab.max !== null
                      ? slab.min === 0
                        ? `Up to Rs ${formatRupees(slab.max, { prefix: false })}`
                        : `Rs ${formatRupees(slab.min + 1, { prefix: false })} – Rs ${formatRupees(slab.max, { prefix: false })}`
                      : `Above Rs ${formatRupees(slab.min, { prefix: false })}`}
                  </td>
                  <td className="py-2 px-3 text-right font-bold text-primary">
                    {slab.rate === 0
                      ? "0% (Tax-Free)"
                      : slab.baseTax > 0
                        ? `Rs ${formatRupees(slab.baseTax, { prefix: false })} + ${formatPercentage(slab.rate)} of amount over Rs ${formatRupees(slab.min, { prefix: false })}`
                        : `${formatPercentage(slab.rate)} of amount over Rs ${formatRupees(slab.min, { prefix: false })}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200/80">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-surface text-primary border-b border-slate-200">
                <th className="py-2.5 px-3 font-bold">Monthly Salary</th>
                <th className="py-2.5 px-3 font-bold text-right">Monthly Tax</th>
                <th className="py-2.5 px-3 font-bold text-right">Take-Home</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {workedExampleSalaries.map((amt) => {
                const sample = calculateSalaryTax(amt, "monthly", taxYear);
                return (
                  <tr key={amt} className="hover:bg-slate-50/70">
                    <td className="py-2 px-3 font-semibold text-primary">
                      Rs {formatRupees(amt, { prefix: false })}
                    </td>
                    <td className="py-2 px-3 text-right font-bold text-accent">
                      {formatRupees(sample.monthlyTax)}
                    </td>
                    <td className="py-2 px-3 text-right font-semibold text-slate-700">
                      {formatRupees(sample.monthlyTakeHome)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-appText-muted leading-relaxed">
        Comparing other FBR taxes? Calculate sales tax on goods with our{" "}
        <Link href="/gst-calculator" prefetch={false} className="text-accent font-semibold underline hover:text-teal-800">
          18% GST Calculator Pakistan
        </Link>{" "}
        or check withholding rates using our{" "}
        <Link href="/property-tax-calculator" prefetch={false} className="text-accent font-semibold underline hover:text-teal-800">
          Property Advance Tax (236C &amp; 236K) Calculator
        </Link>
        .
      </p>
    </section>
  );

  return (
    <CalculatorShell
      content={dynamicContent}
      calculatorInputs={calculatorInputs}
      customTopSection={<div className="md:hidden">{scopeBanner}</div>}
      extraSection={extraSection}
      resultPanel={resultPanel}
      calculatorHistory={
        <CalculatorHistory<SalaryInputs>
          history={history}
          onRestore={handleRestore}
          onDelete={removeEntry}
          onClear={clearAll}
        />
      }
      explanationBox={explanationBox}
      breakdownTable={breakdownSection}
      printReport={<LazyPrintReport data={summaryData} language={lang} />}
    />
  );
}

