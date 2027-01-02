"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import CalculatorShell from "@/components/CalculatorShell";
import MoneyInput from "@/components/MoneyInput";
import Toggle, { ToggleOption } from "@/components/Toggle";
import ResultPanel, { SecondaryResult } from "@/components/ResultPanel";
import ExplanationBox from "@/components/ExplanationBox";
import BreakdownTable, { BreakdownColumn, BreakdownRow } from "@/components/BreakdownTable";
import LazyPrintReport from "@/components/LazyPrintReport";
import CalculatorHistory from "@/components/LazyCalculatorHistory";
import { ptaPageContent } from "@/content/calc/pta";
import {
  calculatePtaTax,
  PtaFilerStatus,
  PtaRegistrationRoute,
  PtaTaxResult,
} from "@/lib/calc/pta";
import { ptaRates } from "@/lib/rates/pta";
import { formatRupees, roundToPaisa } from "@/lib/calc/money";
import { useExplanationLang } from "@/components/LanguageContext";
import { buildPtaSummaryData } from "@/lib/summary/builders";
import { buildWhatsAppText } from "@/lib/summary";
import { useCalculatorHistory } from "@/lib/history/useCalculatorHistory";

interface PtaInputs {
  usdRaw: string;
  usdNum: number;
  rateRaw: string;
  rateNum: number;
  route: PtaRegistrationRoute;
  filerStatus: PtaFilerStatus;
}

export default function PtaTaxCalculatorPage() {
  const content = ptaPageContent;
  const { lang } = useExplanationLang();

  const [usdRaw, setUsdRaw] = useState<string>("");
  const [usdNum, setUsdNum] = useState<number>(0);
  const [isUsdValid, setIsUsdValid] = useState<boolean>(true);

  const [rateRaw, setRateRaw] = useState<string>(String(ptaRates.defaultUsdPkr));
  const [rateNum, setRateNum] = useState<number>(ptaRates.defaultUsdPkr);
  const [isRateValid, setIsRateValid] = useState<boolean>(true);

  const [route, setRoute] = useState<PtaRegistrationRoute>("cnic");
  const [filerStatus, setFilerStatus] = useState<PtaFilerStatus>("filer");

  const { history, recordCalculation, removeEntry, clearAll } =
    useCalculatorHistory<PtaInputs>("pta");

  const routeOptions: ToggleOption<PtaRegistrationRoute>[] = [
    { value: "cnic", label: "CNIC Registration", badge: "Standard" },
    { value: "passport", label: "Passport Registration", badge: "No Income Tax" },
  ];

  const filerOptions: ToggleOption<PtaFilerStatus>[] = [
    { value: "filer", label: "Active Taxpayer (Filer)", badge: "1× IT" },
    { value: "non-filer", label: "Non-Filer", badge: "2× IT" },
  ];

  const isBlank = usdRaw.trim() === "";
  const isRateBlank = rateRaw.trim() === "";

  const result: PtaTaxResult | null = useMemo(() => {
    if (isUsdValid && !isBlank && usdNum > 0 && isRateValid && !isRateBlank && rateNum > 0) {
      return calculatePtaTax(usdNum, rateNum, route, filerStatus);
    }
    return null;
  }, [isUsdValid, isBlank, usdNum, isRateValid, isRateBlank, rateNum, route, filerStatus]);

  useEffect(() => {
    if (result) {
      const routeLabel =
        route === "passport" ? "Passport" : `CNIC ${filerStatus === "filer" ? "Filer" : "Non-Filer"}`;
      const summary = `PTA $${usdNum.toLocaleString("en-US")} @ ${rateNum} (${routeLabel})`;
      const resultSummary = `Total ${formatRupees(result.totalTax, { showPaisaIfDecimal: true })}`;
      recordCalculation({
        summary,
        resultSummary,
        inputs: {
          usdRaw,
          usdNum,
          rateRaw,
          rateNum,
          route,
          filerStatus,
        },
      });
    }
  }, [result, usdRaw, usdNum, rateRaw, rateNum, route, filerStatus, recordCalculation]);

  const handleReset = () => {
    setUsdRaw("");
    setUsdNum(0);
    setIsUsdValid(true);
    setRateRaw(String(ptaRates.defaultUsdPkr));
    setRateNum(ptaRates.defaultUsdPkr);
    setIsRateValid(true);
    setRoute("cnic");
    setFilerStatus("filer");
  };

  const handleExample = () => {
    setUsdRaw("300");
    setUsdNum(300);
    setIsUsdValid(true);
    setRateRaw("280");
    setRateNum(280);
    setIsRateValid(true);
    setRoute("cnic");
    setFilerStatus("filer");
  };

  const handleRestore = (saved: PtaInputs) => {
    setUsdRaw(saved.usdRaw);
    setUsdNum(saved.usdNum);
    setIsUsdValid(true);
    setRateRaw(saved.rateRaw);
    setRateNum(saved.rateNum);
    setIsRateValid(true);
    setRoute(saved.route);
    setFilerStatus(saved.filerStatus);
  };

  const secondaryResults: SecondaryResult[] = result
    ? [
        {
          label: "Customs Value (PKR)",
          value: formatRupees(result.customsValuePkr, { showPaisaIfDecimal: true }),
          subtext: `$${result.usdValue.toLocaleString("en-US")} × Rs ${result.usdPkrRate}`,
        },
        {
          label: "Regulatory Duty (S.R.O. 1064)",
          value: formatRupees(result.regulatoryDuty),
          subtext: `Bracket: ${result.slab.label}`,
        },
        {
          label: `Sales Tax (${roundToPaisa(result.salesTaxRate * 100)}%)`,
          value: formatRupees(result.salesTax, { showPaisaIfDecimal: true }),
          subtext: `On Customs Value + Regulatory Duty`,
          highlight: true,
        },
        {
          label: "Handset Levy",
          value: formatRupees(result.handsetLevy),
          subtext: "Fixed mobile handset levy",
        },
        {
          label: "Income Tax",
          value: formatRupees(result.incomeTax),
          subtext:
            route === "passport"
              ? "Exempt on Passport route"
              : filerStatus === "non-filer"
                ? "CNIC Non-Filer (2× Filer rate)"
                : "CNIC Active Filer rate",
        },
        {
          label: "Customs Duty (Fifth Schedule)",
          value: "Rs 0 (exempt)",
          subtext: "Serial 99/100 — 0% customs duty",
        },
      ]
    : [];

  const fallbackResult = useMemo(
    () => calculatePtaTax(0, rateNum || ptaRates.defaultUsdPkr, route, filerStatus),
    [rateNum, route, filerStatus]
  );

  const summaryData = useMemo(() => {
    return buildPtaSummaryData({
      usdValue: usdNum,
      usdPkrRate: rateNum || ptaRates.defaultUsdPkr,
      route,
      filerStatus,
      result: result || fallbackResult,
      language: lang,
    });
  }, [usdNum, rateNum, route, filerStatus, result, fallbackResult, lang]);

  const copySummaryText = useMemo(() => {
    return buildWhatsAppText(summaryData, lang);
  }, [summaryData, lang]);

  const breakdownColumns: BreakdownColumn[] = [
    { key: "component", header: "PTA Tax Component" },
    { key: "basis", header: "Rate / Basis", align: "center" },
    { key: "amount", header: "Amount (PKR)", align: "right" },
  ];

  const breakdownRows: BreakdownRow[] = result
    ? [
        {
          id: "customs-duty",
          cells: {
            component: (
              <div>
                <span className="font-semibold text-primary block">Customs Duty: Rs 0 (exempt)</span>
                <span className="text-xs text-appText-muted">Customs Act Fifth Schedule serial 99/100</span>
              </div>
            ),
            basis: <span className="text-xs font-semibold text-emerald-700">0% Exempt</span>,
            amount: "Rs 0",
          },
        },
        {
          id: "rd",
          cells: {
            component: (
              <div>
                <span className="font-semibold text-primary block">Regulatory Duty</span>
                <span className="text-xs text-appText-muted">FBR S.R.O. 1064(I)/2026 ({result.slab.label})</span>
              </div>
            ),
            basis: <span className="text-xs font-semibold text-primary">Fixed Slab</span>,
            amount: formatRupees(result.regulatoryDuty, { prefix: false }),
          },
        },
        {
          id: "st",
          isHighlighted: true,
          cells: {
            component: (
              <div>
                <span className="font-semibold text-accent block">
                  Sales Tax ({roundToPaisa(result.salesTaxRate * 100)}%)
                </span>
                <span className="text-xs text-appText-muted">
                  Sales Tax Act s.2(46)(d) on Rs {formatRupees(result.salesTaxBasePkr, { prefix: false, showPaisaIfDecimal: true })}
                </span>
              </div>
            ),
            basis: (
              <span className="inline-block px-2 py-0.5 rounded bg-surface font-semibold text-xs text-accent">
                {roundToPaisa(result.salesTaxRate * 100)}%
              </span>
            ),
            amount: formatRupees(result.salesTax, { prefix: false, showPaisaIfDecimal: true }),
          },
        },
        {
          id: "levy",
          cells: {
            component: (
              <div>
                <span className="font-semibold text-primary block">Mobile Handset Levy</span>
                <span className="text-xs text-appText-muted">Bracket levy ({result.slab.label})</span>
              </div>
            ),
            basis: <span className="text-xs font-semibold text-primary">Fixed Slab</span>,
            amount: formatRupees(result.handsetLevy, { prefix: false }),
          },
        },
        {
          id: "it",
          cells: {
            component: (
              <div>
                <span className="font-semibold text-primary block">Income Tax</span>
                <span className="text-xs text-appText-muted">
                  {route === "passport"
                    ? "Passport registration — exempt"
                    : filerStatus === "non-filer"
                      ? "CNIC Non-Filer (2× Filer rate)"
                      : "CNIC Filer rate"}
                </span>
              </div>
            ),
            basis: (
              <span className="text-xs font-semibold text-primary">
                {route === "passport" ? "Rs 0" : filerStatus === "non-filer" ? "Non-Filer 2×" : "Filer 1×"}
              </span>
            ),
            amount: formatRupees(result.incomeTax, { prefix: false }),
          },
        },
      ]
    : [];

  const dirbsNotice = (
    <div className="p-3.5 bg-amber-50 border border-amber-200/90 rounded-xl text-xs text-amber-950 leading-relaxed">
      <strong className="font-bold text-amber-900">DIRBS Assessed Value Notice:</strong>{" "}
      {lang === "roman"
        ? "FBR tax phone ki apni assessed customs value par lagata hai, shop price par nahi. Final amount hamesha DIRBS ki PSID slip wala hota hai — ye calculator sirf estimate hai."
        : "FBR calculates tax on its own assessed customs value of the phone, not the retail shop price. The final payable amount is always what appears on the official DIRBS PSID slip — this calculator provides an estimate only."}
    </div>
  );

  const calculatorInputs = (
    <div className="space-y-4 md:space-y-5">
      {dirbsNotice}

      <div className="flex items-center justify-between pt-1">
        <span className="text-xs font-bold text-primary uppercase tracking-wider">Device &amp; Rate Details</span>
        <button
          type="button"
          onClick={handleExample}
          className="inline-flex items-center gap-1.5 min-h-[44px] md:min-h-0 px-3 py-2 md:px-2.5 md:py-1 text-xs font-bold text-accent bg-accent-soft hover:bg-teal-100/80 border border-accent/30 rounded-lg transition-all cursor-pointer shadow-2xs active:scale-98"
        >
          <span>💡</span>
          <span>{lang === "roman" ? "Example try karein" : "Try an example"}</span>
        </button>
      </div>

      <MoneyInput
        id="pta-usd-input"
        label="Phone FBR Assessed Value (USD) — Phone ki assessed USD qeemat"
        value={usdRaw}
        onChange={(raw, num, valid) => {
          setUsdRaw(raw);
          setUsdNum(num);
          setIsUsdValid(valid);
        }}
        placeholder="e.g. 300"
        hint="Enter FBR customs assessed phone value in US Dollars, not retail shop price"
        unitLabel="USD"
      />

      <MoneyInput
        id="pta-rate-input"
        label="USD / PKR Exchange Rate — Dollar ka rate"
        value={rateRaw}
        onChange={(raw, num, valid) => {
          setRateRaw(raw);
          setRateNum(num);
          setIsRateValid(valid);
        }}
        placeholder={String(ptaRates.defaultUsdPkr)}
        hint={`Default uses site rates.json USD/PKR (${ptaRates.defaultUsdPkr}); adjust if needed`}
        unitLabel="PKR / USD"
      />

      <Toggle<PtaRegistrationRoute>
        label="PTA Registration Route"
        options={routeOptions}
        value={route}
        onChange={(val) => setRoute(val)}
      />

      {route === "cnic" && (
        <Toggle<PtaFilerStatus>
          label="FBR Filer Status (CNIC Route)"
          options={filerOptions}
          value={filerStatus}
          onChange={(val) => setFilerStatus(val)}
        />
      )}
    </div>
  );

  const resultPanel = (
    <ResultPanel
      title={`PTA Mobile Tax (${route === "passport" ? "Passport" : filerStatus === "filer" ? "CNIC Filer" : "CNIC Non-Filer"})`}
      mainLabel="Estimated Total PTA Tax"
      mainValue={result ? formatRupees(result.totalTax, { showPaisaIfDecimal: true }) : "Rs 0"}
      mainSubtext={
        result
          ? `${result.slab.label} • Customs Duty: Rs 0 (exempt)`
          : undefined
      }
      statusBadge={
        result
          ? {
              text: `${roundToPaisa(result.salesTaxRate * 100)}% Sales Tax Bracket`,
              variant: route === "passport" ? "success" : filerStatus === "filer" ? "neutral" : "warning",
            }
          : undefined
      }
      secondaryResults={secondaryResults}
      copySummaryText={copySummaryText}
      isEmpty={isBlank || isRateBlank || !isUsdValid || !isRateValid || !result}
      footnote="FBR calculates tax on its own assessed customs value, not retail price. Final figure is always on your DIRBS PSID slip."
      onReset={handleReset}
      onExample={handleExample}
    />
  );

  const explanationBox = result ? (
    <ExplanationBox
      type="tax"
      romanUrduText={`Phone ki FBR assessed qeemat $${result.usdValue.toLocaleString("en-US")} aur rate Rs ${result.usdPkrRate}/USD par customs value Rs ${formatRupees(result.customsValuePkr, { prefix: false, showPaisaIfDecimal: true })} banti hai. Bracket "${result.slab.label}" ke mutabiq Customs Duty Rs 0 (exempt), Regulatory Duty Rs ${formatRupees(result.regulatoryDuty, { prefix: false })}, Sales Tax (${roundToPaisa(result.salesTaxRate * 100)}%) Rs ${formatRupees(result.salesTax, { prefix: false, showPaisaIfDecimal: true })}, Handset Levy Rs ${formatRupees(result.handsetLevy, { prefix: false })}, aur Income Tax Rs ${formatRupees(result.incomeTax, { prefix: false })} shamil kar ke kul andazan PTA tax Rs ${formatRupees(result.totalTax, { prefix: false, showPaisaIfDecimal: true })} banta hai. FBR tax phone ki apni assessed customs value par lagata hai, shop price par nahi. Final amount hamesha DIRBS ki PSID slip wala hota hai — ye calculator sirf estimate hai.`}
      englishText={`At a customs value of Rs ${formatRupees(result.customsValuePkr, { prefix: false, showPaisaIfDecimal: true })} ($${result.usdValue.toLocaleString("en-US")} × Rs ${result.usdPkrRate}), bracket "${result.slab.label}" applies: Customs Duty Rs 0 (exempt), Regulatory Duty Rs ${formatRupees(result.regulatoryDuty, { prefix: false })}, Sales Tax (${roundToPaisa(result.salesTaxRate * 100)}%) Rs ${formatRupees(result.salesTax, { prefix: false, showPaisaIfDecimal: true })}, Handset Levy Rs ${formatRupees(result.handsetLevy, { prefix: false })}, and Income Tax Rs ${formatRupees(result.incomeTax, { prefix: false })} — totaling Rs ${formatRupees(result.totalTax, { prefix: false, showPaisaIfDecimal: true })}. FBR calculates tax on its own assessed customs value of the phone, not the retail shop price. Final payable amount is always what appears on your DIRBS PSID slip.`}
      referenceContentEn={
        <p>
          <strong>Law:</strong> FBR S.R.O. 1064(I)/2026 (Regulatory Duty), Customs Act Fifth Schedule serial 99/100 (0% Customs Duty), and Sales Tax Act s.2(46)(d). Check{" "}
          <Link href="/gst-calculator" prefetch={false} className="text-accent underline font-semibold hover:text-teal-700">
            18% GST Calculator Pakistan
          </Link>{" "}
          or{" "}
          <Link href="/methodology" prefetch={false} className="text-accent underline font-semibold hover:text-teal-700">
            tax methodology
          </Link>
          .
        </p>
      }
      referenceContentRoman={
        <p>
          <strong>Qanoon:</strong> FBR S.R.O. 1064(I)/2026 (Regulatory Duty), Customs Act Fifth Schedule serial 99/100 (0% Customs Duty), aur Sales Tax Act s.2(46)(d).{" "}
          <Link href="/gst-calculator" prefetch={false} className="text-accent underline font-semibold hover:text-teal-700">
            18% GST Calculator
          </Link>{" "}
          aur{" "}
          <Link href="/methodology" prefetch={false} className="text-accent underline font-semibold hover:text-teal-700">
            mukammal methodology
          </Link>{" "}
          bhi dekhein.
        </p>
      }
    />
  ) : null;

  const breakdownSection = result ? (
    <BreakdownTable
      title={`PTA Registration Breakdown (${route === "passport" ? "Passport" : filerStatus === "filer" ? "CNIC Filer" : "CNIC Non-Filer"})`}
      subtitle={`Verified FBR S.R.O. 1064(I)/2026 & Sales Tax Act s.2(46)(d) line items for ${result.slab.label}.`}
      columns={breakdownColumns}
      rows={breakdownRows}
      totalLabel="Estimated Total PTA Tax"
      totalValue={formatRupees(result.totalTax, { showPaisaIfDecimal: true })}
    />
  ) : null;

  const extraSection = (
    <section
      data-statutory="true"
      className="bg-white p-4 md:p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <span className="text-[11px] font-extrabold text-accent uppercase tracking-wider">
            FBR S.R.O. 1064(I)/2026 • Fifth Schedule Serial 99/100
          </span>
          <h2 className="text-base md:text-lg font-extrabold text-primary tracking-tight">
            Official PTA Mobile Phone Tax Slabs (USD Assessed Brackets)
          </h2>
        </div>
        <Link href="/methodology" prefetch={false} className="text-xs font-bold text-accent hover:underline shrink-0">
          Statutory sources →
        </Link>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200/80">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-surface text-primary border-b border-slate-200">
              <th className="py-2.5 px-3 font-bold">Phone Value (USD)</th>
              <th className="py-2.5 px-3 font-bold text-right">Regulatory Duty</th>
              <th className="py-2.5 px-3 font-bold text-right">Sales Tax Rate</th>
              <th className="py-2.5 px-3 font-bold text-right">Handset Levy</th>
              <th className="py-2.5 px-3 font-bold text-right">Income Tax (CNIC Filer)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {ptaRates.slabs.map((slab) => (
              <tr key={slab.id} className="hover:bg-slate-50/70">
                <td className="py-2 px-3 font-semibold text-primary whitespace-nowrap">{slab.label}</td>
                <td className="py-2 px-3 text-right font-medium text-slate-700 whitespace-nowrap">
                  {formatRupees(slab.regulatoryDuty)}
                </td>
                <td className="py-2 px-3 text-right font-bold text-accent whitespace-nowrap">
                  {Math.round(slab.salesTaxRate * 100)}%
                </td>
                <td className="py-2 px-3 text-right font-medium text-slate-700 whitespace-nowrap">
                  {formatRupees(slab.handsetLevy)}
                </td>
                <td className="py-2 px-3 text-right font-semibold text-primary whitespace-nowrap">
                  {formatRupees(slab.incomeTaxCnicFiler)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-appText-muted leading-relaxed">
        <strong>Note:</strong> Customs Duty is 0% (Rs 0 exempt) across all brackets. Income Tax is doubled for CNIC Non-Filers and Rs 0 on Passport registration. Comparing other FBR tools? Open our{" "}
        <Link href="/salary-tax-calculator" prefetch={false} className="text-accent font-semibold underline hover:text-teal-800">
          Salary Tax Calculator 2026-27
        </Link>{" "}
        or{" "}
        <Link href="/gst-calculator" prefetch={false} className="text-accent font-semibold underline hover:text-teal-800">
          18% GST Calculator Pakistan
        </Link>
        .
      </p>
    </section>
  );

  const dynamicContent = {
    ...content,
    faqs: content.faqs.map((faq) => {
      if (lang === "roman" && faq.question === "How to check PTA tax on mobile? (PTA tax check online)") {
        return {
          question: faq.question,
          answer:
            'PTA tax check online ke liye pehle is calculator se tax ka andaza lagayein, phir aakhri wajib-ul-ada raqam PTA ke DIRBS system (dirbs.pta.gov.pk), *8484# dial kar ke, ya apna IMEI 8484 par SMS kar ke confirm karein — DIRBS PSID slip wali raqam hi final hoti hai. Apne phone par *#06# dial karein, 15-digit IMEI nazar aye ga. Wo IMEI SMS karke 8484 par bhej dein — PTA jawab mein phone ki DIRBS status bata de ga. Yehi IMEI aap PTA ki DIRBS website (dirbs.pta.gov.pk) ya official DVS app par muft bhi check kar sakte hain. Agar jawab "Compliant" aye to phone PTA approved hai aur koi tax nahi dena. Agar registered nahi hai to is calculator se tax ka andaza lagayein, phir DIRBS (dirbs.pta.gov.pk/drs ya *8484#) se register karein — final payable amount hamesha official DIRBS PSID slip wala hota hai.',
        };
      }
      return faq;
    }),
    disclaimer:
      lang === "roman"
        ? "FBR tax phone ki apni assessed customs value par lagata hai, shop price par nahi. Final amount hamesha DIRBS ki PSID slip wala hota hai — ye calculator sirf estimate hai."
        : content.disclaimer,
  };

  return (
    <CalculatorShell
      content={dynamicContent}
      calculatorInputs={calculatorInputs}
      customTopSection={<div className="md:hidden">{dirbsNotice}</div>}
      extraSection={extraSection}
      resultPanel={resultPanel}
      calculatorHistory={
        <CalculatorHistory<PtaInputs>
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
