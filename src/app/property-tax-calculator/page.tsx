"use client";

import React, { useState } from "react";
import Link from "next/link";
import CalculatorShell from "@/components/CalculatorShell";
import MoneyInput from "@/components/MoneyInput";
import Toggle, { ToggleOption } from "@/components/Toggle";
import ResultPanel, { SecondaryResult } from "@/components/ResultPanel";
import ExplanationBox from "@/components/ExplanationBox";
import BreakdownTable, { BreakdownColumn, BreakdownRow } from "@/components/BreakdownTable";
import { propertyPageContent } from "@/content/calc/property";
import {
  calculatePropertyTax,
  PropertyTaxResult,
  PropertyTransactionType,
  FilerStatus,
} from "@/lib/calc/property";
import { formatRupees } from "@/lib/calc/money";
import { useExplanationLang } from "@/components/LanguageContext";
import LazyPrintReport from "@/components/LazyPrintReport";
import { buildPropertySummaryData } from "@/lib/summary/builders";
import { buildWhatsAppText } from "@/lib/summary";
import CalculatorHistory from "@/components/LazyCalculatorHistory";
import { useCalculatorHistory } from "@/lib/history/useCalculatorHistory";

interface PropertyInputs {
  propertyValRaw: string;
  propertyValNum: number;
  transaction: PropertyTransactionType;
  filerStatus: FilerStatus;
}

export default function PropertyTaxCalculatorPage() {
  const content = propertyPageContent;
  const { lang } = useExplanationLang();

  const [propertyValRaw, setPropertyValRaw] = useState<string>("");
  const [propertyValNum, setPropertyValNum] = useState<number>(0);
  const [isValid, setIsValid] = useState<boolean>(true);

  const [transaction, setTransaction] = useState<PropertyTransactionType>("buy");
  const [filerStatus, setFilerStatus] = useState<FilerStatus>("filer");

  const { history, recordCalculation, removeEntry, clearAll } =
    useCalculatorHistory<PropertyInputs>("property");

  const handleReset = () => {
    setPropertyValRaw("");
    setPropertyValNum(0);
    setIsValid(true);
    setTransaction("buy");
    setFilerStatus("filer");
  };

  const handleExample = () => {
    setPropertyValRaw("10000000");
    setPropertyValNum(10000000);
    setIsValid(true);
    setTransaction("buy");
    setFilerStatus("filer");
  };

  const handleRestore = (saved: PropertyInputs) => {
    setTransaction(saved.transaction);
    setFilerStatus(saved.filerStatus);
    setPropertyValRaw(saved.propertyValRaw);
    setPropertyValNum(saved.propertyValNum);
    setIsValid(true);
  };

  const transactionOptions: ToggleOption<PropertyTransactionType>[] = [
    { value: "buy", label: "Buy Property (Section 236K)", badge: "Buyer" },
    { value: "sell", label: "Sell Property (Section 236C)", badge: "Seller" },
  ];

  const filerOptions: ToggleOption<FilerStatus>[] = [
    { value: "filer", label: "Active Taxpayer (Filer)", badge: "ATL" },
    { value: "non-filer", label: "Non-Filer", badge: "Non-ATL" },
  ];

  const isBlank = propertyValRaw.trim() === "";
  let result: PropertyTaxResult | null = null;
  if (isValid && !isBlank && propertyValNum > 0) {
    result = calculatePropertyTax(propertyValNum, transaction, filerStatus);
  }

  // Record valid calculation into history (debounced)
  React.useEffect(() => {
    if (isValid && !isBlank && propertyValNum > 0 && result) {
      const summary = `Property ${transaction === "buy" ? "Buy" : "Sell"} — Rs ${formatRupees(
        propertyValNum,
        { prefix: false }
      )} (${filerStatus === "filer" ? "Filer" : "Non-Filer"})`;
      const resultSummary = `Tax Rs ${formatRupees(result.taxAmount, { prefix: false })}`;

      recordCalculation({
        summary,
        resultSummary,
        inputs: {
          propertyValRaw,
          propertyValNum,
          transaction,
          filerStatus,
        },
      });
    }
  }, [
    propertyValRaw,
    propertyValNum,
    transaction,
    filerStatus,
    isValid,
    isBlank,
    result,
    recordCalculation,
  ]);

  const secondaryResults: SecondaryResult[] = result
    ? [
        {
          label: "Advance Tax Rate Applied",
          value: result.ratePercentage,
          subtext: `FBR Section ${result.sectionCode} Rate`,
        },
        {
          label: result.transaction === "buy" ? "Total Buyer Outlay" : "Net Seller Realization",
          value: formatRupees(result.transaction === "buy" ? result.totalForBuyer : result.netForSeller),
          subtext: result.transaction === "buy" ? "Property price + Advance tax" : "Property price − Advance tax",
          highlight: true,
        },
        {
          label: "Filer vs Non-Filer Difference",
          value: formatRupees(result.savingsVsNonFiler),
          subtext: result.comparisonText,
        },
        {
          label: "Opposite Status Tax",
          value: formatRupees(result.oppositeFilerTax),
          subtext: result.filerStatus === "filer" ? "If non-filer" : "If active filer",
        },
      ]
    : [];

  const summaryData = React.useMemo(() => {
    return buildPropertySummaryData({
      propertyValueRaw: propertyValRaw,
      propertyValueNum: propertyValNum,
      transaction,
      filerStatus,
      result: result || calculatePropertyTax(0, transaction, filerStatus),
      language: lang,
    });
  }, [propertyValRaw, propertyValNum, transaction, filerStatus, result, lang]);

  const copySummaryText = React.useMemo(() => {
    return buildWhatsAppText(summaryData, lang);
  }, [summaryData, lang]);

  // Breakdown Table: Side-by-Side Comparison
  const breakdownColumns: BreakdownColumn[] = [
    { key: "metric", header: "Comparison Factor" },
    { key: "filer", header: "Active Filer (ATL)", align: "right" },
    { key: "nonFiler", header: "Non-Filer", align: "right" },
    { key: "diff", header: "Filer Advantage (Savings)", align: "right" },
  ];

  let breakdownRows: BreakdownRow[] = [];
  if (result) {
    const filerCalc = calculatePropertyTax(result.propertyValue, result.transaction, "filer");
    const nonFilerCalc = calculatePropertyTax(result.propertyValue, result.transaction, "non-filer");

    breakdownRows = [
      {
        id: "rate",
        cells: {
          metric: <span className="font-semibold text-primary">Withholding Rate Applied</span>,
          filer: <span className="font-semibold text-emerald-700">{filerCalc.ratePercentage}</span>,
          nonFiler: <span className="font-semibold text-amber-800">{nonFilerCalc.ratePercentage}</span>,
          diff: (
            <span className="font-bold text-accent">
              {(nonFilerCalc.rate * 100 - filerCalc.rate * 100).toFixed(2)}% Lower
            </span>
          ),
        },
      },
      {
        id: "tax",
        isHighlighted: true,
        cells: {
          metric: (
            <div>
              <span className="font-semibold text-primary block">FBR Advance Income Tax</span>
              <span className="text-xs text-appText-muted">Section {result.sectionCode}</span>
            </div>
          ),
          filer: formatRupees(filerCalc.taxAmount, { prefix: true }),
          nonFiler: formatRupees(nonFilerCalc.taxAmount, { prefix: true }),
          diff: (
            <span className="font-bold text-accent">
              Save {formatRupees(nonFilerCalc.taxAmount - filerCalc.taxAmount)}
            </span>
          ),
        },
      },
      {
        id: "total",
        cells: {
          metric: (
            <span className="font-semibold text-primary">
              {result.transaction === "buy" ? "Total Cost to Buyer" : "Net Proceeds to Seller"}
            </span>
          ),
          filer: formatRupees(
            result.transaction === "buy" ? filerCalc.totalForBuyer : filerCalc.netForSeller,
            { prefix: true }
          ),
          nonFiler: formatRupees(
            result.transaction === "buy" ? nonFilerCalc.totalForBuyer : nonFilerCalc.netForSeller,
            { prefix: true }
          ),
          diff: (
            <span className="font-semibold text-accent">
              {formatRupees(Math.abs(nonFilerCalc.taxAmount - filerCalc.taxAmount))} benefit
            </span>
          ),
        },
      },
    ];
  }

  const calculatorInputs = (
    <div className="space-y-6">
      {/* Transaction Type Toggle */}
      <Toggle<PropertyTransactionType>
        label="Transaction Type"
        options={transactionOptions}
        value={transaction}
        onChange={(val) => setTransaction(val)}
      />

      {/* Property Details Header with Try an Example Button */}
      <div className="flex items-center justify-between pt-1">
        <span className="text-xs font-bold text-primary uppercase tracking-wider">Property Consideration</span>
        <button
          type="button"
          onClick={handleExample}
          className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 px-3 py-2 sm:px-2.5 sm:py-1 text-xs font-bold text-accent bg-accent-soft hover:bg-teal-100/80 border border-accent/30 rounded-lg transition-all cursor-pointer shadow-2xs active:scale-98"
        >
          <span>💡</span>
          <span>{lang === "roman" ? "Example try karein" : "Try an example"}</span>
        </button>
      </div>

      {/* Property Value Input */}
      <MoneyInput
        id="property-value-input"
        label="Property Value / Consideration (PKR) — FBR ki tay shuda ya actual qeemat"
        value={propertyValRaw}
        onChange={(r, v, valid) => {
          setPropertyValRaw(r);
          setPropertyValNum(v);
          setIsValid(valid);
        }}
        placeholder="e.g. 10,000,000"
        hint="Enter the higher of actual sale price or official FBR notified valuation — FBR rate ya asal qeemat"
        unitLabel="PKR"
      />

      {/* Filer Status Toggle */}
      <Toggle<FilerStatus>
        label="Tax Filer Status"
        options={filerOptions}
        value={filerStatus}
        onChange={(val) => setFilerStatus(val)}
      />

      {/* Provincial Notice Box */}
      <div className="p-4 bg-gradient-to-r from-surface via-slate-50 to-surface border border-slate-200/90 rounded-xl text-xs text-appText-muted space-y-1 shadow-2xs">
        <span className="font-bold text-primary block text-xs uppercase tracking-wider flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-accent"></span>
          Provincial Fees &amp; Capital Gains Tax Note:
        </span>
        <p className="leading-relaxed">
          Provincial stamp duty, registration fees, and Capital Value Tax (CVT) vary by province (Punjab, Sindh, KP, Balochistan) and are NOT included in this tool. Confirm local levies with your sub-registrar office. For comprehensive statutory derivation, read our{" "}
          <Link href="/methodology" className="text-blue-700 font-semibold underline hover:text-blue-900">
            property tax methodology
          </Link>
          . You can also calculate salary withholding tax using our{" "}
          <Link href="/salary-tax-calculator" className="text-blue-700 font-semibold underline hover:text-blue-900">
            salary tax calculator
          </Link>
          .
        </p>
      </div>
    </div>
  );

  const resultPanel = (
    <ResultPanel
      title={`Property Advance Tax (${result?.sectionCode || "236"})`}
      mainLabel={`Section ${result?.sectionCode || "236"} Advance Tax`}
      mainValue={result ? formatRupees(result.taxAmount) : "Rs 0"}
      mainSubtext={
        result
          ? `${result.filerStatus === "filer" ? "Filer" : "Non-Filer"} Rate: ${result.ratePercentage} on ${formatRupees(result.propertyValue)}`
          : undefined
      }
      statusBadge={
        result
          ? {
              text:
                result.filerStatus === "filer"
                  ? `Filer ${result.ratePercentage}`
                  : `Non-Filer ${result.ratePercentage}`,
              variant: result.filerStatus === "filer" ? "success" : "warning",
            }
          : undefined
      }
      secondaryResults={secondaryResults}
      copySummaryText={copySummaryText}
      isEmpty={isBlank || !isValid || !result}
      footnote="Finance Act 2026. Late-filer category was abolished in TY2027. Filers can adjust this advance tax in their annual return."
      onReset={handleReset}
      onExample={handleExample}
    />
  );

  const isBuy = result?.transaction === "buy";
  const isFiler = result?.filerStatus === "filer";
  const rateFormatted = result ? (result.rate * 100).toFixed(2).replace(/\.00$/, "") : "";
  const filerStatusUrdu = isFiler ? "فائلر" : "نان فائلر";
  const transactionUrdu = isBuy ? "خرید رہے ہیں" : "بیچ رہے ہیں";

  const rateClean = rateFormatted;
  const buyerOrSellerEn = isBuy ? "buyer" : "seller";
  const buyerOrSellerRoman = isBuy ? "kharidar" : "farokht kaninda";
  const filerOrNonFiler = isFiler ? "filer" : "non-filer";

  const propFormatted = result ? formatRupees(result.propertyValue, { prefix: false, showPaisaIfDecimal: true }) : "0";

  const explanationBox = result ? (
    <ExplanationBox
      type="tax"
      romanUrduText={`Property ki qeemat Rs ${propFormatted} hai. Aap ${buyerOrSellerRoman} hain aur aapki category ${filerOrNonFiler} hai. Section ${result.sectionCode} ke mutabiq ${rateClean}% ki sharah lagti hai. Is tarah withholding tax Rs ${formatRupees(result.taxAmount, { prefix: false })} banta hai. ${
        isFiler
          ? `Non-filer hone par yehi tax Rs ${formatRupees(result.oppositeFilerTax, { prefix: false })} banta — filer hone se aapko Rs ${formatRupees(result.savingsVsNonFiler, { prefix: false })} ki bachat hui.`
          : `Filer hone par yehi tax sirf Rs ${formatRupees(result.oppositeFilerTax, { prefix: false })} banta.`
      }`}
      englishText={`The property value is Rs ${propFormatted}. You are the ${buyerOrSellerEn} and your category is ${filerOrNonFiler}. Under Section ${result.sectionCode} a rate of ${rateClean}% applies. The withholding tax is therefore Rs ${formatRupees(result.taxAmount, { prefix: false })}. ${
        isFiler
          ? `As a non-filer this same tax would be Rs ${formatRupees(result.oppositeFilerTax, { prefix: false })} — being a filer saves you Rs ${formatRupees(result.savingsVsNonFiler, { prefix: false })}.`
          : `As a filer this same tax would be only Rs ${formatRupees(result.oppositeFilerTax, { prefix: false })}.`
      }`}
      referenceContentEn={
        <p>
          <strong>Law:</strong> Income Tax Ordinance 2001, Sections 236C (Seller) and 236K (Buyer). Finance Act 2026. Filer buyer 1.25%, filer seller 2.75%. Late-filer category abolished in TY2027. Read our detailed{" "}
          <Link href="/methodology" className="text-accent underline font-semibold hover:text-teal-700">
            property tax methodology &amp; statutory rules →
          </Link>
        </p>
      }
      referenceContentRoman={
        <p>
          <strong>Qanoon:</strong> Income Tax Ordinance 2001, Sections 236C (Farokht kaninda) aur 236K (Kharidar). Finance Act 2026. Filer kharidar 1.25%, filer farokht kaninda 2.75%. Late-filer category TY2027 mein khatam kar di gayi hai. Mukammal{" "}
          <Link href="/methodology" className="text-accent underline font-semibold hover:text-teal-700">
            property tax methodology dekhein →
          </Link>
        </p>
      }
    />
  ) : null;

  const breakdownSection = result ? (
    <BreakdownTable
      title={`Section ${result.sectionCode} Comparison Table`}
      subtitle={`Side-by-side comparison for a property valued at ${formatRupees(result.propertyValue)}.`}
      columns={breakdownColumns}
      rows={breakdownRows}
      totalLabel="Filer Total Financial Benefit"
      totalValue={`Save ${formatRupees(result.savingsVsNonFiler)}`}
    />
  ) : null;

  const exampleValues = [5000000, 10000000, 25000000, 50000000, 75000000] as const;

  const filerSubsection = (
    <section
      data-statutory="true"
      className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_8px_25px_-5px_rgba(11,42,74,0.05)] p-5 sm:p-7 space-y-4 print:hidden"
    >
      <div>
        <span className="text-xs font-bold text-accent uppercase tracking-wider block">Filer Advantage</span>
        <h2 className="text-xl sm:text-2xl font-extrabold text-primary tracking-tight mt-0.5">
          Property Tax for Filers in Pakistan
        </h2>
      </div>
      <p className="text-slate-700 leading-relaxed text-xs sm:text-sm font-medium">
        A property tax filer pays much less advance tax than a non-filer on the same deal — the calculator below shows both side by side. Active taxpayers on the FBR Active Taxpayer List (ATL) qualify for substantial advance withholding tax savings on both purchase and sale transactions under the Income Tax Ordinance 2001 (Finance Act 2026).
      </p>
      <p className="text-slate-700 leading-relaxed text-xs sm:text-sm font-medium">
        Roman Urdu mein: jab aap property khareedte hain to Section 236K ke teht advance tax lagta hai, aur jab bechte hain to Section 236C lagta hai. Filer kharidar sirf 1.25% deta hai jabke non-filer kharidar ko property ki qeemat ke hisab se 10.5% se 18.5% tak dena parta hai. Isi tarah filer farokht kaninda 2.75% aur non-filer 11.5% deta hai. Ye tax FBR ki tay shuda valuation ya asal sale price, jo zyada ho, us par lagta hai, aur filer isay apne annual income tax return mein adjust kar sakta hai.
      </p>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="overflow-x-auto rounded-xl border border-slate-200/80">
          <table className="w-full text-left border-collapse text-xs">
            <caption className="text-left font-bold text-primary py-2.5 px-3 bg-surface border-b border-slate-200">
              Section 236C &amp; 236K Rates 2026-27 (Finance Act 2026)
            </caption>
            <thead>
              <tr className="bg-surface text-primary border-b border-slate-200">
                <th className="py-2.5 px-3 font-bold">Transaction</th>
                <th className="py-2.5 px-3 font-bold text-right">Filer (ATL)</th>
                <th className="py-2.5 px-3 font-bold text-right">Non-Filer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr className="hover:bg-slate-50/70">
                <td className="py-2 px-3 text-slate-700 font-medium">Buyer — Section 236K (up to Rs 50,000,000)</td>
                <td className="py-2 px-3 text-right font-bold text-emerald-700">1.25%</td>
                <td className="py-2 px-3 text-right font-bold text-amber-800">10.5%</td>
              </tr>
              <tr className="hover:bg-slate-50/70">
                <td className="py-2 px-3 text-slate-700 font-medium">Buyer — Section 236K (Rs 50M to Rs 100M)</td>
                <td className="py-2 px-3 text-right font-bold text-emerald-700">1.25%</td>
                <td className="py-2 px-3 text-right font-bold text-amber-800">14.5%</td>
              </tr>
              <tr className="hover:bg-slate-50/70">
                <td className="py-2 px-3 text-slate-700 font-medium">Buyer — Section 236K (above Rs 100,000,000)</td>
                <td className="py-2 px-3 text-right font-bold text-emerald-700">1.25%</td>
                <td className="py-2 px-3 text-right font-bold text-amber-800">18.5%</td>
              </tr>
              <tr className="hover:bg-slate-50/70">
                <td className="py-2 px-3 text-slate-700 font-medium">Seller — Section 236C (all values)</td>
                <td className="py-2 px-3 text-right font-bold text-emerald-700">2.75%</td>
                <td className="py-2 px-3 text-right font-bold text-amber-800">11.5%</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="overflow-x-auto rounded-xl border border-slate-200/80">
          <table className="w-full text-left border-collapse text-xs">
            <caption className="text-left font-bold text-primary py-2.5 px-3 bg-surface border-b border-slate-200">
              Worked Examples: Advance Tax by Property Value
            </caption>
            <thead>
              <tr className="bg-surface text-primary border-b border-slate-200">
                <th className="py-2.5 px-3 font-bold">Property Value</th>
                <th className="py-2.5 px-3 font-bold text-right">Filer Buyer (236K)</th>
                <th className="py-2.5 px-3 font-bold text-right">Filer Seller (236C)</th>
                <th className="py-2.5 px-3 font-bold text-right">Non-Filer Buyer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {exampleValues.map((value) => (
                <tr key={value} className="hover:bg-slate-50/70">
                  <td className="py-2 px-3 text-slate-700 font-medium">
                    Rs {formatRupees(value, { prefix: false })}
                  </td>
                  <td className="py-2 px-3 text-right font-bold text-primary">
                    Rs {formatRupees(calculatePropertyTax(value, "buy", "filer").taxAmount, { prefix: false })}
                  </td>
                  <td className="py-2 px-3 text-right font-bold text-primary">
                    Rs {formatRupees(calculatePropertyTax(value, "sell", "filer").taxAmount, { prefix: false })}
                  </td>
                  <td className="py-2 px-3 text-right font-bold text-amber-800">
                    Rs {formatRupees(calculatePropertyTax(value, "buy", "non-filer").taxAmount, { prefix: false })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-slate-700 leading-relaxed text-xs sm:text-sm font-medium">
        For example, on a property valued at Rs 10,000,000 (1 crore), a filer buyer pays Rs 125,000 under Section 236K while a non-filer buyer pays Rs 1,050,000 — a saving of Rs 925,000. A filer seller pays Rs 275,000 under Section 236C against Rs 1,150,000 for a non-filer seller. Provincial stamp duty, registration fee and Capital Value Tax (CVT) are separate and are not included above. To check your salary withholding, use our{" "}
        <Link href="/salary-tax-calculator" className="text-blue-700 font-semibold underline hover:text-blue-900">
          salary tax calculator Pakistan
        </Link>
        , or calculate Zakat on your assets with the{" "}
        <Link href="/zakat-calculator" className="text-blue-700 font-semibold underline hover:text-blue-900">
          Zakat calculator
        </Link>
        . Full statutory detail is on our{" "}
        <Link href="/methodology" className="text-blue-700 font-semibold underline hover:text-blue-900">
          methodology page
        </Link>
        .
      </p>
    </section>
  );

  const dynamicContent = {
    ...content,
    faqs: content.faqs.map((faq) => {
      const romanAnswers: Record<string, string> = {
        "Does this property tax calculator work for Punjab and Lahore property?":
          "Ji haan — ye page property tax calculator Punjab aur property tax calculator Lahore ke tor par federal FBR advance tax ke liye kaam karta hai, kyunke section 236C (seller) aur 236K (buyer) ke rates poore Pakistan mein ek jaisay hain, Punjab aur Lahore samait: filer seller 2.75%, non-filer seller 11.5%; filer buyer 1.25%, non-filer buyer property value ke hisab se 10.5% se 18.5%. Property value likhein (FBR valuation ya sale price, jo zyada ho) aur dono taraf filer ya non-filer select karein. Punjab stamp duty, registration fee aur Capital Value Tax (CVT) jaisay provincial charges alag hain, har soobay aur district mein mukhtalif hotay hain, aur is calculator mein shamil NAHI hain — registration se pehle apne local sub-registrar office se confirm kar lein.",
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

  return (
    <CalculatorShell
      content={dynamicContent}
      calculatorInputs={calculatorInputs}
      resultPanel={resultPanel}
      calculatorHistory={
        <CalculatorHistory<PropertyInputs>
          history={history}
          onRestore={handleRestore}
          onDelete={removeEntry}
          onClear={clearAll}
        />
      }
      extraSection={filerSubsection}
      explanationBox={explanationBox}
      breakdownTable={breakdownSection}
      printReport={<LazyPrintReport data={summaryData} language={lang} />}
    />
  );
}

