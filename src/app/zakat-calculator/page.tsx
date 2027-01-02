"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import CalculatorShell from "@/components/CalculatorShell";
import MoneyInput from "@/components/MoneyInput";
import Toggle, { ToggleOption } from "@/components/Toggle";
import ResultPanel, { SecondaryResult } from "@/components/ResultPanel";
import ExplanationBox from "@/components/ExplanationBox";
import BreakdownTable, { BreakdownColumn, BreakdownRow } from "@/components/BreakdownTable";
import { calculatorPages } from "@/content/pages";
import { calculateZakat, ZakatCalculationResult, GoldPurity, GOLD_PURITY_CONFIG } from "@/lib/calc/zakat";
import { formatRupees, roundToPaisa } from "@/lib/calc/money";
import { zakatRates } from "@/lib/rates/zakat";
import { useExplanationLang } from "@/components/LanguageContext";
import ratesData from "@/data/rates.json";
import { useLiveRates } from "@/lib/rates/useLiveRates";
import LazyPrintReport from "@/components/LazyPrintReport";
import { buildZakatSummaryData } from "@/lib/summary/builders";
import { buildWhatsAppText } from "@/lib/summary";
import CalculatorHistory from "@/components/LazyCalculatorHistory";
import { useCalculatorHistory } from "@/lib/history/useCalculatorHistory";

type MetalUnit = "tola" | "grams";

interface ZakatInputs {
  cashRaw: string;
  cashNum: number;
  bankRaw: string;
  bankNum: number;
  goldUnit: MetalUnit;
  goldQtyRaw: string;
  goldQtyNum: number;
  goldPurity: GoldPurity;
  silverUnit: MetalUnit;
  silverQtyRaw: string;
  silverQtyNum: number;
  businessRaw: string;
  businessNum: number;
  investmentsRaw: string;
  investmentsNum: number;
  debtsRaw: string;
  debtsNum: number;
  alreadyPaidRaw: string;
  alreadyPaidNum: number;
}

export default function ZakatCalculatorPage() {
  const content = calculatorPages.zakat;
  const { lang } = useExplanationLang();

  // Step Collapsible visibility — Step 1 open by default; Step 2 & 3 collapsed by default and expandable
  const [step1Open, setStep1Open] = useState<boolean>(true);
  const [step2Open, setStep2Open] = useState<boolean>(false);
  const [step3Open, setStep3Open] = useState<boolean>(false);

  // Asset inputs state — all empty by default per Prompt 22
  const [cashRaw, setCashRaw] = useState<string>("");
  const [cashNum, setCashNum] = useState<number>(0);

  const [bankRaw, setBankRaw] = useState<string>("");
  const [bankNum, setBankNum] = useState<number>(0);

  const { rates, status, isFetching } = useLiveRates();
  const [isManualGold, setIsManualGold] = useState<boolean>(false);
  const [isManualSilver, setIsManualSilver] = useState<boolean>(false);

  const [goldUnit, setGoldUnit] = useState<MetalUnit>("tola");
  const [goldQtyRaw, setGoldQtyRaw] = useState<string>("");
  const [goldQtyNum, setGoldQtyNum] = useState<number>(0);
  const [goldPurity, setGoldPurity] = useState<GoldPurity>("24k");
  const [goldRateRaw, setGoldRateRaw] = useState<string>(rates.goldPerTolaPKR.toFixed(2));
  const [goldRateNum, setGoldRateNum] = useState<number>(rates.goldPerTolaPKR);

  const [silverUnit, setSilverUnit] = useState<MetalUnit>("tola");
  const [silverQtyRaw, setSilverQtyRaw] = useState<string>("");
  const [silverQtyNum, setSilverQtyNum] = useState<number>(0);
  const [silverRateRaw, setSilverRateRaw] = useState<string>(rates.silverPerTolaPKR.toFixed(2));
  const [silverRateNum, setSilverRateNum] = useState<number>(rates.silverPerTolaPKR);

  // Sync state when live rates arrive if user hasn't overridden
  useEffect(() => {
    if (!isManualGold && rates.goldPerTolaPKR > 0) {
      setGoldRateRaw(rates.goldPerTolaPKR.toFixed(2));
      setGoldRateNum(rates.goldPerTolaPKR);
    }
  }, [rates.goldPerTolaPKR, isManualGold]);

  useEffect(() => {
    if (!isManualSilver && rates.silverPerTolaPKR > 0) {
      setSilverRateRaw(rates.silverPerTolaPKR.toFixed(2));
      setSilverRateNum(rates.silverPerTolaPKR);
    }
  }, [rates.silverPerTolaPKR, isManualSilver]);

  const [businessRaw, setBusinessRaw] = useState<string>("");
  const [businessNum, setBusinessNum] = useState<number>(0);

  const [investmentsRaw, setInvestmentsRaw] = useState<string>("");
  const [investmentsNum, setInvestmentsNum] = useState<number>(0);

  const [debtsRaw, setDebtsRaw] = useState<string>("");
  const [debtsNum, setDebtsNum] = useState<number>(0);

  const [alreadyPaidRaw, setAlreadyPaidRaw] = useState<string>("");
  const [alreadyPaidNum, setAlreadyPaidNum] = useState<number>(0);

  const { history, recordCalculation, removeEntry, clearAll } =
    useCalculatorHistory<ZakatInputs>("zakat");

  const handleReset = () => {
    setCashRaw("");
    setCashNum(0);
    setBankRaw("");
    setBankNum(0);
    setGoldUnit("tola");
    setGoldQtyRaw("");
    setGoldQtyNum(0);
    setGoldPurity("24k");
    setIsManualGold(false);
    setGoldRateRaw(rates.goldPerTolaPKR.toFixed(2));
    setGoldRateNum(rates.goldPerTolaPKR);
    setSilverUnit("tola");
    setSilverQtyRaw("");
    setSilverQtyNum(0);
    setIsManualSilver(false);
    setSilverRateRaw(rates.silverPerTolaPKR.toFixed(2));
    setSilverRateNum(rates.silverPerTolaPKR);
    setBusinessRaw("");
    setBusinessNum(0);
    setInvestmentsRaw("");
    setInvestmentsNum(0);
    setDebtsRaw("");
    setDebtsNum(0);
    setAlreadyPaidRaw("");
    setAlreadyPaidNum(0);
    setStep1Open(true);
    setStep2Open(false);
    setStep3Open(false);
  };

  const handleExample = () => {
    setCashRaw("500000");
    setCashNum(500000);
    setBankRaw("");
    setBankNum(0);
    setGoldQtyRaw("");
    setGoldQtyNum(0);
    setSilverQtyRaw("");
    setSilverQtyNum(0);
    setBusinessRaw("");
    setBusinessNum(0);
    setInvestmentsRaw("");
    setInvestmentsNum(0);
    setDebtsRaw("");
    setDebtsNum(0);
    setAlreadyPaidRaw("");
    setAlreadyPaidNum(0);
    setStep1Open(true);
  };

  const handleRestore = (saved: ZakatInputs) => {
    setCashRaw(saved.cashRaw);
    setCashNum(saved.cashNum);
    setBankRaw(saved.bankRaw);
    setBankNum(saved.bankNum);
    setGoldUnit(saved.goldUnit);
    setGoldQtyRaw(saved.goldQtyRaw);
    setGoldQtyNum(saved.goldQtyNum);
    setGoldPurity(saved.goldPurity);
    setSilverUnit(saved.silverUnit);
    setSilverQtyRaw(saved.silverQtyRaw);
    setSilverQtyNum(saved.silverQtyNum);
    setBusinessRaw(saved.businessRaw);
    setBusinessNum(saved.businessNum);
    setInvestmentsRaw(saved.investmentsRaw);
    setInvestmentsNum(saved.investmentsNum);
    setDebtsRaw(saved.debtsRaw);
    setDebtsNum(saved.debtsNum);
    setAlreadyPaidRaw(saved.alreadyPaidRaw);
    setAlreadyPaidNum(saved.alreadyPaidNum);
    setStep1Open(true);
    if (saved.goldQtyNum > 0 || saved.silverQtyNum > 0) setStep2Open(true);
    if (saved.businessNum > 0 || saved.investmentsNum > 0 || saved.debtsNum > 0 || saved.alreadyPaidNum > 0) {
      setStep3Open(true);
    }
  };

  const [isOnline, setIsOnline] = useState<boolean>(true);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsOnline(navigator.onLine);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const isStale = React.useMemo(() => {
    try {
      const updatedMs = new Date(rates.lastUpdated).getTime();
      return Date.now() - updatedMs > 48 * 3600 * 1000;
    } catch {
      return false;
    }
  }, [rates.lastUpdated]);

  const unitOptions: ToggleOption<MetalUnit>[] = [
    { value: "tola", label: "Tola" },
    { value: "grams", label: "Grams" },
  ];

  // Perform live calculation
  const result: ZakatCalculationResult = calculateZakat({
    cashInHand: cashNum,
    bankSavings: bankNum,
    goldUnit,
    goldQuantity: goldQtyNum,
    goldRatePerTola: goldRateNum,
    goldPurity,
    silverUnit,
    silverQuantity: silverQtyNum,
    silverRatePerTola: silverRateNum,
    businessStock: businessNum,
    investments: investmentsNum,
    debtsToDeduct: debtsNum,
    alreadyPaid: alreadyPaidNum,
  });

  const hasAnyInput =
    cashNum > 0 ||
    bankNum > 0 ||
    goldQtyNum > 0 ||
    silverQtyNum > 0 ||
    businessNum > 0 ||
    investmentsNum > 0;

  // Record valid calculation into history (debounced)
  useEffect(() => {
    if (hasAnyInput && result) {
      let summary = `Zakat — Net Assets Rs ${formatRupees(result.netZakatableWealth, { prefix: false })}`;
      if (
        cashNum > 0 &&
        bankNum === 0 &&
        goldQtyNum === 0 &&
        silverQtyNum === 0 &&
        businessNum === 0 &&
        investmentsNum === 0 &&
        debtsNum === 0
      ) {
        summary = `Zakat — Cash Rs ${formatRupees(cashNum, { prefix: false })}`;
      }
      const resultSummary =
        result.zakatDue > 0
          ? `Zakat Rs ${formatRupees(result.zakatDue, { prefix: false })}`
          : result.isZakatDue
            ? "Zakat Due"
            : "Below Nisab — Rs 0";

      recordCalculation({
        summary,
        resultSummary,
        inputs: {
          cashRaw,
          cashNum,
          bankRaw,
          bankNum,
          goldUnit,
          goldQtyRaw,
          goldQtyNum,
          goldPurity,
          silverUnit,
          silverQtyRaw,
          silverQtyNum,
          businessRaw,
          businessNum,
          investmentsRaw,
          investmentsNum,
          debtsRaw,
          debtsNum,
          alreadyPaidRaw,
          alreadyPaidNum,
        },
      });
    }
  }, [
    hasAnyInput,
    cashRaw,
    cashNum,
    bankRaw,
    bankNum,
    goldUnit,
    goldQtyRaw,
    goldQtyNum,
    goldPurity,
    silverUnit,
    silverQtyRaw,
    silverQtyNum,
    businessRaw,
    businessNum,
    investmentsRaw,
    investmentsNum,
    debtsRaw,
    debtsNum,
    alreadyPaidRaw,
    alreadyPaidNum,
    result,
    recordCalculation,
  ]);

  // Secondary Results for ResultPanel
  const secondaryResults: SecondaryResult[] = [
    {
      label: "Net Zakatable Wealth — Kul qabil-e-zakat dolat",
      value: formatRupees(result.netZakatableWealth),
      subtext: `Total assets ${formatRupees(result.totalGrossWealth)} minus debts ${formatRupees(result.totalDebts)}`,
    },
    {
      label: "Applicable Nisab Threshold",
      value: formatRupees(result.nisabThreshold),
      subtext: result.nisabUsed === "silver" ? "Silver standard (52.5 tola)" : "Gold standard (7.5 tola)",
      highlight: true,
    },
    {
      label: "Zakat Already Paid",
      value: formatRupees(result.alreadyPaid),
      subtext: "Bank auto-deduction or prior charity",
    },
    {
      label: "Remaining Zakat Payable",
      value: formatRupees(result.remainingDue),
      subtext: "To be paid to eligible recipients",
    },
  ];

  const summaryData = React.useMemo(() => {
    return buildZakatSummaryData({
      cashInHand: cashNum,
      bankSavings: bankNum,
      goldQuantity: goldQtyNum,
      goldUnit,
      goldPurity,
      goldRatePerTola: goldRateNum,
      silverQuantity: silverQtyNum,
      silverUnit,
      silverRatePerTola: silverRateNum,
      businessStock: businessNum,
      investments: investmentsNum,
      debtsToDeduct: debtsNum,
      result,
      language: lang,
    });
  }, [
    cashNum, bankNum, goldQtyNum, goldUnit, goldPurity, goldRateNum,
    silverQtyNum, silverUnit, silverRateNum, businessNum, investmentsNum,
    debtsNum, result, lang
  ]);

  const copySummaryText = React.useMemo(() => {
    return buildWhatsAppText(summaryData, lang);
  }, [summaryData, lang]);

  // Asset Breakdown Rows
  const breakdownColumns: BreakdownColumn[] = [
    { key: "category", header: "Asset / Deduction Item" },
    { key: "detail", header: "Description / Quantity" },
    { key: "value", header: "Valuation (PKR)", align: "right" },
  ];

  const breakdownRows: BreakdownRow[] = [
    ...result.assetBreakdown
      .filter((item) => item.grossValue > 0)
      .map((item, idx) => ({
        id: `asset-${idx}`,
        cells: {
          category: <span className="font-semibold text-primary">{item.category}</span>,
          detail: <span className="text-xs text-appText-muted">{item.detail}</span>,
          value: formatRupees(item.grossValue, { prefix: false }),
        },
      })),
    ...(result.totalDebts > 0
      ? [
        {
          id: "debts",
          cells: {
            category: <span className="font-semibold text-red-700">Less: Deductible Debts</span>,
            detail: <span className="text-xs text-red-600">Immediate liabilities due</span>,
            value: `-${formatRupees(result.totalDebts, { prefix: false })}`,
          },
        },
      ]
      : []),
  ];

  // Custom Top Section: Government Bank Auto-Deduction Box
  const customTopSection = (
    <div className="bg-gradient-to-r from-amber-50 via-white to-amber-50/50 border border-amber-300 rounded-2xl p-5 sm:p-6 text-xs sm:text-sm text-amber-950 space-y-2 shadow-[0_4px_20px_-2px_rgba(217,119,6,0.08)]">
      <div className="flex flex-wrap items-center gap-2.5 min-w-0">
        <span className="px-3 py-1 rounded-full bg-amber-200 text-amber-950 font-black text-xs uppercase tracking-wider shadow-2xs shrink-0">
          Official Notification
        </span>
        <span className="font-extrabold text-primary text-sm sm:text-base break-words">
          Government Bank Deduction Nisab 2026: {formatRupees(zakatRates.governmentBankNisab2026.amount)}
        </span>
      </div>
      <p className="text-amber-900 leading-relaxed font-medium">
        {zakatRates.governmentBankNisab2026.explanation} Notified by the Ministry of Poverty Alleviation & SBP ({zakatRates.governmentBankNisab2026.circular}).
      </p>
    </div>
  );

  const calculatorInputs = (
    <div className="space-y-6">
      {/* =========================================================================
          STEP 1: CASH & BANK (OPEN BY DEFAULT)
         ========================================================================= */}
      <div className="bg-slate-50/70 p-3.5 sm:p-5 rounded-2xl border border-slate-200/90 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200/80 gap-1.5 sm:gap-2">
          <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-tight sm:tracking-wider text-primary flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1 truncate">
            <span className="w-5 h-5 rounded-full bg-primary text-white text-xs flex items-center justify-center font-bold shrink-0">1</span>
            <span className="truncate sm:whitespace-normal">Step 1: Cash &amp; Bank</span>
          </h3>

          {/* Desktop action buttons */}
          <div className="hidden sm:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExample}
              className="text-xs font-bold text-accent hover:text-accent-dark px-2.5 py-1 rounded-lg bg-white border border-accent/30 shadow-2xs cursor-pointer flex items-center gap-1 transition-colors active:scale-98 shrink-0"
            >
              <span>💡</span>
              <span>{lang === "roman" ? "Example try karein" : "Try an example"}</span>
            </button>
            <button
              type="button"
              onClick={() => setStep1Open(!step1Open)}
              className="text-xs font-bold text-accent hover:text-accent-dark px-3 py-1 rounded-lg bg-white border border-accent/30 shadow-2xs cursor-pointer flex items-center gap-1 transition-colors shrink-0"
            >
              <span>{step1Open ? "Collapse" : "Expand"}</span>
              <span>{step1Open ? "▲" : "▼"}</span>
            </button>
          </div>

          {/* Mobile Collapse/Expand button — fits comfortably without overflow */}
          <div className="sm:hidden flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setStep1Open(!step1Open)}
              className="text-[11px] font-bold text-accent hover:text-accent-dark px-3 py-2 min-h-[44px] rounded-lg bg-white border border-accent/30 shadow-2xs cursor-pointer flex items-center gap-1 transition-colors shrink-0 whitespace-nowrap"
            >
              <span>{step1Open ? "Collapse" : "Expand"}</span>
              <span className="text-[10px]">{step1Open ? "▲" : "▼"}</span>
            </button>
          </div>
        </div>

        {step1Open && (
          <div className="space-y-3 animate-in fade-in duration-200">
            {/* Mobile-only Try an example button placed cleanly inside Step 1 */}
            <div className="sm:hidden flex justify-end">
              <button
                type="button"
                onClick={handleExample}
                className="text-xs font-bold text-accent hover:text-accent-dark px-3 py-2 min-h-[44px] rounded-lg bg-white border border-accent/30 shadow-2xs cursor-pointer flex items-center gap-1.5 transition-colors active:scale-98"
              >
                <span>💡</span>
                <span>{lang === "roman" ? "Example try karein" : "Try an example"}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <MoneyInput
                id="cash-input"
                label="Cash in Hand — Naqad raqam"
                value={cashRaw}
                onChange={(r, v) => {
                  setCashRaw(r);
                  setCashNum(v);
                }}
                placeholder="e.g. 500,000"
              />
              <MoneyInput
                id="bank-input"
                label="Bank Savings / Deposits — Bank balance"
                value={bankRaw}
                onChange={(r, v) => {
                  setBankRaw(r);
                  setBankNum(v);
                }}
                placeholder="e.g. 200,000"
              />
            </div>
          </div>
        )}
      </div>

      {/* =========================================================================
          STEP 2: GOLD & SILVER (COLLAPSED BY DEFAULT, EXPANDABLE)
         ========================================================================= */}
      <div className="bg-slate-50/70 p-3.5 sm:p-5 rounded-2xl border border-slate-200/90 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200/80 gap-1.5 sm:gap-2">
          <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-tight sm:tracking-wider text-primary flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1 truncate">
            <span className="w-5 h-5 rounded-full bg-primary text-white text-xs flex items-center justify-center font-bold shrink-0">2</span>
            <span className="truncate sm:whitespace-normal">Step 2: Gold &amp; Silver</span>
          </h3>
          <button
            type="button"
            onClick={() => setStep2Open(!step2Open)}
            className="text-[11px] sm:text-xs font-bold text-accent hover:text-accent-dark px-3 py-2 sm:py-1 min-h-[44px] sm:min-h-0 rounded-lg bg-white border border-accent/30 shadow-2xs cursor-pointer flex items-center gap-1 transition-colors shrink-0 whitespace-nowrap"
          >
            <span>{step2Open ? "Collapse" : "Expand"}</span>
            <span>{step2Open ? "▲" : "▼"}</span>
          </button>
        </div>
        <p className="text-xs text-slate-600 font-medium">
          {lang === "roman"
            ? "Apna sona darj karein taake aaj ke live rate par zakat on gold ka hisab ho sake."
            : "Enter your gold to work out zakat on gold at today's live rate."}
        </p>

        {step2Open ? (
          <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-5 animate-in fade-in duration-200">
            {/* Gold Input */}
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="gold-quantity" className="block text-xs font-bold text-primary mb-1.5">
                    Gold Quantity — Sone ki miqdaar
                  </label>
                  <div className="flex items-center rounded-xl border border-slate-200 bg-white shadow-xs focus-within:ring-2 focus-within:ring-accent focus-within:border-accent overflow-hidden transition-all">
                    <input
                      id="gold-quantity"
                      type="number"
                      min="0"
                      step="any"
                      value={goldQtyRaw}
                      onFocus={(e) => {
                        if (e.target.value === "0") e.target.select();
                      }}
                      onChange={(e) => {
                        setGoldQtyRaw(e.target.value);
                        setGoldQtyNum(parseFloat(e.target.value) || 0);
                      }}
                      className="flex-1 min-w-0 px-3.5 py-2.5 min-h-[46px] text-base font-semibold text-slate-900 bg-transparent focus:outline-none"
                      placeholder="e.g. 10"
                    />
                    <div
                      role="radiogroup"
                      aria-label="Gold Unit"
                      className="flex items-center p-1 bg-slate-100/90 rounded-lg m-1 border border-slate-200/80 shrink-0 gap-0.5"
                    >
                      <button
                        type="button"
                        role="radio"
                        aria-checked={goldUnit === "tola"}
                        onClick={() => setGoldUnit("tola")}
                        className={`min-h-[34px] px-2.5 py-1 text-xs font-bold rounded-md transition-all cursor-pointer whitespace-nowrap select-none ${goldUnit === "tola"
                          ? "bg-primary text-white shadow-xs"
                          : "text-slate-600 hover:text-primary hover:bg-white/70"
                          }`}
                      >
                        Tola
                      </button>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={goldUnit === "grams"}
                        onClick={() => setGoldUnit("grams")}
                        className={`min-h-[34px] px-2.5 py-1 text-xs font-bold rounded-md transition-all cursor-pointer whitespace-nowrap select-none ${goldUnit === "grams"
                          ? "bg-primary text-white shadow-xs"
                          : "text-slate-600 hover:text-primary hover:bg-white/70"
                          }`}
                      >
                        Grams
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="gold-rate-per-tola" className="block text-xs font-bold text-primary mb-1.5">
                    Today&apos;s Gold Rate / Tola
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400 select-none">
                      Rs
                    </span>
                    <input
                      id="gold-rate-per-tola"
                      type="text"
                      value={goldRateRaw}
                      onFocus={(e) => {
                        if (e.target.value === "0") e.target.select();
                      }}
                      onChange={(e) => {
                        setIsManualGold(true);
                        const cleaned = e.target.value.replace(/[, \s]/g, "");
                        setGoldRateRaw(e.target.value);
                        setGoldRateNum(parseFloat(cleaned) || 0);
                      }}
                      className="w-full pl-10 pr-14 py-2.5 min-h-[46px] rounded-xl border border-slate-200 text-base font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-accent transition-all shadow-xs"
                      placeholder={`e.g. ${rates.goldPerTolaPKR.toFixed(2)}`}
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 select-none">
                      /tola
                    </span>
                  </div>
                </div>
              </div>

              {/* Gold Purity Selector (Fix 4) */}
              <div className="space-y-1.5 pt-1">
                <label className="block text-xs font-bold text-primary">
                  Gold Purity — Sone ki Purity (Karat)
                </label>
                <div
                  role="radiogroup"
                  aria-label="Gold Purity"
                  className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-100/90 p-1.5 rounded-xl border border-slate-200/90 shadow-inner-soft"
                >
                  {(
                    [
                      { value: "24k", label: "24K (100%)" },
                      { value: "22k", label: "22K (91.67%)" },
                      { value: "21k", label: "21K (87.5%)" },
                      { value: "18k", label: "18K (75%)" },
                    ] as const
                  ).map((p) => {
                    const isSelected = goldPurity === p.value;
                    return (
                      <button
                        key={p.value}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => setGoldPurity(p.value)}
                        className={`min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-bold rounded-lg transition-all duration-150 flex items-center justify-center text-center cursor-pointer ${isSelected
                          ? "bg-primary text-white shadow-sm scale-[1.01]"
                          : "text-slate-600 hover:text-primary hover:bg-white/80"
                          }`}
                      >
                        <span>{p.label}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-appText-muted font-medium">
                  {lang === "roman"
                    ? "22K/21K jewellery Pakistan mein aam hai — apni zewar par likhi hui purity muntakhib karein."
                    : "22K/21K jewellery is common in Pakistan — select the purity stamped on your jewellery."}
                </p>
              </div>

              <div className="text-[11px] text-amber-900 font-medium bg-amber-50/90 p-2.5 rounded-lg border border-amber-200/80">
                <p>
                  {isManualGold
                    ? (lang === "roman"
                      ? `Aapka darj karda rate: Rs ${goldRateNum.toFixed(2)}/tola (Manual rate).`
                      : `Manual rate: Rs ${goldRateNum.toFixed(2)}/tola. Entered by user.`)
                    : !isOnline
                      ? `Offline — rates from ${rates.lastUpdatedLabel}. Gold: Rs ${rates.goldPerTolaPKR.toFixed(2)}/tola. Stored locally on device.`
                      : isFetching
                        ? (lang === "roman"
                          ? `Taaza rates load ho rahe hain… (Pichli rate: Rs ${rates.goldPerTolaPKR.toFixed(2)}/tola — ${rates.lastUpdatedLabel})`
                          : `Loading live rates… (Previous rate: Rs ${rates.goldPerTolaPKR.toFixed(2)}/tola — ${rates.lastUpdatedLabel})`)
                        : status === "live"
                          ? (lang === "roman"
                            ? `Live rate — updated ${rates.lastUpdatedLabel}. Gold: Rs ${rates.goldPerTolaPKR.toFixed(2)}/tola. Ye international spot price se hisab hai.`
                            : `Live rate — updated ${rates.lastUpdatedLabel}. Gold: Rs ${rates.goldPerTolaPKR.toFixed(2)}/tola. Calculated from international spot price.`)
                          : (lang === "roman"
                            ? `Aakhri available rates (${rates.lastUpdatedLabel}) se dikhaye ja rahe hain. Gold: Rs ${rates.goldPerTolaPKR.toFixed(2)}/tola.`
                            : `Showing last available rates from ${rates.lastUpdatedLabel}. Gold: Rs ${rates.goldPerTolaPKR.toFixed(2)}/tola.`)}
                </p>
              </div>
            </div>

            {/* Silver Input */}
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="silver-quantity" className="block text-xs font-bold text-primary mb-1.5">
                    Silver Quantity — Chandi ki miqdaar
                  </label>
                  <div className="flex items-center rounded-xl border border-slate-200 bg-white shadow-xs focus-within:ring-2 focus-within:ring-accent focus-within:border-accent overflow-hidden transition-all">
                    <input
                      id="silver-quantity"
                      type="number"
                      min="0"
                      step="any"
                      value={silverQtyRaw}
                      onFocus={(e) => {
                        if (e.target.value === "0") e.target.select();
                      }}
                      onChange={(e) => {
                        setSilverQtyRaw(e.target.value);
                        setSilverQtyNum(parseFloat(e.target.value) || 0);
                      }}
                      className="flex-1 min-w-0 px-3.5 py-2.5 min-h-[46px] text-base font-semibold text-slate-900 bg-transparent focus:outline-none"
                      placeholder="e.g. 52.5"
                    />
                    <div
                      role="radiogroup"
                      aria-label="Silver Unit"
                      className="flex items-center p-1 bg-slate-100/90 rounded-lg m-1 border border-slate-200/80 shrink-0 gap-0.5"
                    >
                      <button
                        type="button"
                        role="radio"
                        aria-checked={silverUnit === "tola"}
                        onClick={() => setSilverUnit("tola")}
                        className={`min-h-[34px] px-2.5 py-1 text-xs font-bold rounded-md transition-all cursor-pointer whitespace-nowrap select-none ${silverUnit === "tola"
                          ? "bg-primary text-white shadow-xs"
                          : "text-slate-600 hover:text-primary hover:bg-white/70"
                          }`}
                      >
                        Tola
                      </button>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={silverUnit === "grams"}
                        onClick={() => setSilverUnit("grams")}
                        className={`min-h-[34px] px-2.5 py-1 text-xs font-bold rounded-md transition-all cursor-pointer whitespace-nowrap select-none ${silverUnit === "grams"
                          ? "bg-primary text-white shadow-xs"
                          : "text-slate-600 hover:text-primary hover:bg-white/70"
                          }`}
                      >
                        Grams
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="silver-rate-per-tola" className="block text-xs font-bold text-primary mb-1.5">
                    Today&apos;s Silver Rate / Tola
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400 select-none">
                      Rs
                    </span>
                    <input
                      id="silver-rate-per-tola"
                      type="text"
                      value={silverRateRaw}
                      onFocus={(e) => {
                        if (e.target.value === "0") e.target.select();
                      }}
                      onChange={(e) => {
                        setIsManualSilver(true);
                        const cleaned = e.target.value.replace(/[, \s]/g, "");
                        setSilverRateRaw(e.target.value);
                        setSilverRateNum(parseFloat(cleaned) || 0);
                      }}
                      className="w-full pl-10 pr-14 py-2.5 min-h-[46px] rounded-xl border border-slate-200 text-base font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-accent transition-all shadow-xs"
                      placeholder={`e.g. ${rates.silverPerTolaPKR.toFixed(2)}`}
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 select-none">
                      /tola
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-[11px] text-amber-900 font-medium bg-amber-50/90 p-2.5 rounded-lg border border-amber-200/80">
                <p>
                  {isManualSilver
                    ? (lang === "roman"
                      ? `Aapka darj karda rate: Rs ${silverRateNum.toFixed(2)}/tola (Manual rate).`
                      : `Manual rate: Rs ${silverRateNum.toFixed(2)}/tola. Entered by user.`)
                    : !isOnline
                      ? `Offline — rates from ${rates.lastUpdatedLabel}. Silver: Rs ${rates.silverPerTolaPKR.toFixed(2)}/tola. Stored locally on device.`
                      : isFetching
                        ? (lang === "roman"
                          ? `Taaza rates load ho rahe hain… (Pichli rate: Rs ${rates.silverPerTolaPKR.toFixed(2)}/tola — ${rates.lastUpdatedLabel})`
                          : `Loading live rates… (Previous rate: Rs ${rates.silverPerTolaPKR.toFixed(2)}/tola — ${rates.lastUpdatedLabel})`)
                        : status === "live"
                          ? (lang === "roman"
                            ? `Live rate — updated ${rates.lastUpdatedLabel}. Silver: Rs ${rates.silverPerTolaPKR.toFixed(2)}/tola. Ye international spot price se hisab hai.`
                            : `Live rate — updated ${rates.lastUpdatedLabel}. Silver: Rs ${rates.silverPerTolaPKR.toFixed(2)}/tola. Calculated from international spot price.`)
                          : (lang === "roman"
                            ? `Aakhri available rates (${rates.lastUpdatedLabel}) se dikhaye ja rahe hain. Silver: Rs ${rates.silverPerTolaPKR.toFixed(2)}/tola.`
                            : `Showing last available rates from ${rates.lastUpdatedLabel}. Silver: Rs ${rates.silverPerTolaPKR.toFixed(2)}/tola.`)}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-500 font-medium">
            {"Optional: Click \"Expand\" to declare jewellery, bars, or coins. (Current: " + goldQtyNum + " " + goldUnit + " gold, " + silverQtyNum + " " + silverUnit + " silver, 2.5% Zakat Rate, 52.5 tola silver nisab)."}
          </p>
        )}
      </div>

      {/* =========================================================================
          STEP 3: BUSINESS, INVESTMENTS & DEBTS (COLLAPSED BY DEFAULT, EXPANDABLE)
         ========================================================================= */}
      <div className="bg-slate-50/70 p-3.5 sm:p-5 rounded-2xl border border-slate-200/90 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200/80 gap-1.5 sm:gap-2">
          <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-tight sm:tracking-wider text-primary flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1 truncate">
            <span className="w-5 h-5 rounded-full bg-primary text-white text-xs flex items-center justify-center font-bold shrink-0">3</span>
            <span className="text-xs sm:text-sm truncate sm:overflow-visible">Step 3: Business, Investments &amp; Debts</span>
          </h3>
          <button
            type="button"
            onClick={() => setStep3Open(!step3Open)}
            className="text-[11px] sm:text-xs font-bold text-accent hover:text-accent-dark px-3 py-2 sm:py-1 min-h-[44px] sm:min-h-0 rounded-lg bg-white border border-accent/30 shadow-2xs cursor-pointer flex items-center gap-1 transition-colors shrink-0 whitespace-nowrap"
          >
            <span>{step3Open ? "Collapse" : "Expand"}</span>
            <span>{step3Open ? "▲" : "▼"}</span>
          </button>
        </div>

        {step3Open ? (
          <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-4 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <MoneyInput
                id="business-input"
                label="Business Stock / Goods for Trade — Karobari maal-e-tijarat"
                value={businessRaw}
                onChange={(r, v) => {
                  setBusinessRaw(r);
                  setBusinessNum(v);
                }}
                placeholder="e.g. 300,000"
              />
              <MoneyInput
                id="investments-input"
                label="Shares & Financial Investments — Shares aur sarmayakari"
                value={investmentsRaw}
                onChange={(r, v) => {
                  setInvestmentsRaw(r);
                  setInvestmentsNum(v);
                }}
                placeholder="e.g. 150,000"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
              <MoneyInput
                id="debts-input"
                label="Debts / Liabilities to Deduct — Wajib-ul-ada qarz (minus honge)"
                value={debtsRaw}
                onChange={(r, v) => {
                  setDebtsRaw(r);
                  setDebtsNum(v);
                }}
                placeholder="e.g. 50,000"
                hint="Debts due immediately or within this year"
              />
              <MoneyInput
                id="already-paid-input"
                label="Zakat Already Paid This Year — Pehle se ada shuda Zakat"
                value={alreadyPaidRaw}
                onChange={(r, v) => {
                  setAlreadyPaidRaw(r);
                  setAlreadyPaidNum(v);
                }}
                placeholder="e.g. 5,000"
                hint="Bank 1 Ramadan deduction or advance charity"
              />
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-500 font-medium">
            Optional: Click &quot;+ Add Business &amp; Debts&quot; to enter commercial stock, mutual funds, or deductible liabilities.
          </p>
        )}
      </div>
    </div>
  );

  const liveGoldRate = rates.goldPerTolaPKR > 0 ? rates.goldPerTolaPKR : goldRateNum;
  const liveSilverRate = rates.silverPerTolaPKR > 0 ? rates.silverPerTolaPKR : silverRateNum;

  const resultPanel = (
    <div className="space-y-3">
      <ResultPanel
        title="Zakat Result (2.5%)"
        mainLabel="Total Zakat Due (Annual)"
        mainValue={formatRupees(result.zakatDue)}
        mainSubtext={result.nisabExplanation}
        statusBadge={{
          text: result.statusLabel,
          variant: result.isZakatDue ? "due" : "not_due",
        }}
        secondaryResults={secondaryResults}
        copySummaryText={copySummaryText}
        isEmpty={!hasAnyInput}
        footnote={zakatRates.disclaimerText}
        onReset={handleReset}
        onExample={handleExample}
      />

      {/* Live Gold & Silver Per-Tola Summary */}
      <div className="px-3.5 py-2 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-slate-800 flex flex-wrap items-center justify-between gap-2 shadow-2xs">
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
          <span className="font-bold text-primary">Today&apos;s gold price in Pakistan:</span>
          <span className="font-extrabold text-amber-950" data-allow-select="true">
            Rs {formatRupees(liveGoldRate, { prefix: false })}/tola
          </span>
        </div>
        <span className="text-xs text-slate-700 font-semibold">
          Silver: Rs {formatRupees(liveSilverRate, { prefix: false })}/tola
        </span>
      </div>

      {/* Live Rate Timestamp / 48-Hour Stale Warning */}
      {isStale && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-900 space-y-1 shadow-2xs">
          <div className="flex items-center gap-1.5 font-bold text-amber-900">
            <span className="text-amber-600">⚠️</span>
            <span>
              {lang === "roman"
                ? "Rates 48 ghante se zyada purane hain — Zakat ka hisaab dobara check karein."
                : "Rates are older than 48 hours — please verify rates before paying Zakat."}
            </span>
          </div>
        </div>
      )}
      {!isOnline ? (
        <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2 shadow-2xs">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            <span>
              <strong className="text-amber-950">Offline — rates from {rates.lastUpdatedLabel}</strong>
              <span className="mx-1.5 text-amber-500">•</span>
              <span className="text-amber-800">Stored on device</span>
            </span>
          </span>
          <span className="text-[11px] text-amber-700 font-medium">
            Cached copy
          </span>
        </div>
      ) : isFetching ? (
        <div className="px-3.5 py-2 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900 flex flex-wrap items-center justify-between gap-2 shadow-2xs">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-sky-500 animate-ping"></span>
            <span>
              <strong className="text-sky-950">
                {lang === "roman" ? "Taaza market rates load ho rahe hain…" : "Fetching live market rates…"}
              </strong>
              {rates.lastUpdatedLabel && (
                <>
                  <span className="mx-1.5 text-sky-400">•</span>
                  <span className="text-sky-800 text-[11px]">
                    {lang === "roman" ? `Pichli rates: ${rates.lastUpdatedLabel}` : `Previous: ${rates.lastUpdatedLabel}`}
                  </span>
                </>
              )}
            </span>
          </span>
          <span className="text-[11px] text-sky-700 font-medium">
            gold-api.com + open.er-api.com
          </span>
        </div>
      ) : status === "live" ? (
        <div className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200/90 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2 shadow-2xs">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>
              <strong className="text-slate-800">Rates updated:</strong> {rates.lastUpdatedLabel}
              <span className="mx-1.5 text-slate-400">•</span>
              <strong className="text-slate-800">Last checked:</strong> {rates.lastCheckedLabel || rates.lastUpdatedLabel}
            </span>
          </span>
          <span className="text-[11px] text-slate-500 font-medium">
            Source: gold-api.com + open.er-api.com
          </span>
        </div>
      ) : (
        <div className="px-3.5 py-2 rounded-xl bg-amber-50/80 border border-amber-200/90 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2 shadow-2xs">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            <span>
              <strong className="text-amber-950">
                {lang === "roman"
                  ? `Aakhri available rates ${rates.lastUpdatedLabel} se dikhaye ja rahe hain`
                  : `Showing last available rates from ${rates.lastUpdatedLabel}`}
              </strong>
            </span>
          </span>
          <span className="text-[11px] text-amber-800 font-medium">
            Source: gold-api.com + open.er-api.com
          </span>
        </div>
      )}

      <p className="text-[11px] text-slate-500 font-medium leading-relaxed px-1">
        {lang === "roman"
          ? "Note: Ye rates international spot price se USD/PKR rate par convert kiye gaye hain. Pakistan ke local Sarafa market ka rate is se mukhtalif (aam tor par zyada) ho sakta hai, is liye aap ke local jeweller ka rate yahan dikhaye gaye rate se match na kare to ye normal hai."
          : "Note: These rates are converted from the international spot price at the USD/PKR exchange rate. Pakistan's local Sarafa market rate can be different (usually higher), so your local jeweller's rate may not match the rate shown here."}
      </p>

      {/* Cross-link to Ushr Calculator (Part 4) */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50/90 via-teal-50/50 to-lime-50/60 border border-emerald-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
        <div className="text-xs sm:text-sm text-slate-800 leading-snug">
          <span className="font-bold text-primary block text-xs uppercase tracking-wider mb-0.5">
            {lang === "roman" ? "Zameen Ki Paidawar (Crops)" : "Agricultural Produce (Crops)"}
          </span>
          {lang === "roman"
            ? "Kya aapki fasal par Ushr banta hai? Ushr fasal uthte hi dena hota hai — 2.5% wali Zakat se alag hisab hai."
            : "Do you owe Ushr on your agricultural harvest? Ushr is due at harvest time — calculated separately from 2.5% wealth Zakat."}
        </div>
        <Link
          href="/ushr-calculator"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-primary hover:bg-slate-800 rounded-xl shrink-0 transition-colors shadow-xs"
        >
          <span>Ushr Calculator</span>
          <span>→</span>
        </Link>
      </div>
    </div>
  );

  const isAbove = result.nisabThreshold > 0 && result.netZakatableWealth >= result.nisabThreshold;
  const nisabLabelEn = result.nisabUsed === "gold" ? "gold, 7.5 tola" : "silver, 52.5 tola";
  const nisabLabelRoman = result.nisabUsed === "gold" ? "sona, 7.5 tola" : "chandi, 52.5 tola";

  const purityInfo = GOLD_PURITY_CONFIG[goldPurity] || GOLD_PURITY_CONFIG["24k"];
  const goldValuationRoman =
    goldQtyNum > 0
      ? ` Sona: ${goldQtyNum} ${goldUnit} ${purityInfo.karat}K @ Rs ${goldRateNum.toFixed(2)}/tola${goldPurity !== "24k" ? ` × ${purityInfo.percent}` : ""} = Rs ${formatRupees(result.goldValue, { prefix: false })}.`
      : "";
  const goldValuationEn =
    goldQtyNum > 0
      ? ` Gold: ${goldQtyNum} ${goldUnit} ${purityInfo.karat}K @ Rs ${goldRateNum.toFixed(2)}/tola${goldPurity !== "24k" ? ` × ${purityInfo.percent}` : ""} = Rs ${formatRupees(result.goldValue, { prefix: false })}.`
      : "";

  const nisabCalcNoteRoman =
    result.nisabUsed === "silver"
      ? ` (52.5 tola chandi @ Rs ${silverRateNum.toFixed(2)}/tola = Rs ${formatRupees(result.nisabThreshold, { prefix: false })})`
      : ` (7.5 tola sona @ Rs ${goldRateNum.toFixed(2)}/tola = Rs ${formatRupees(result.nisabThreshold, { prefix: false })})`;

  const nisabCalcNoteEn =
    result.nisabUsed === "silver"
      ? ` (52.5 tola silver @ Rs ${silverRateNum.toFixed(2)}/tola = Rs ${formatRupees(result.nisabThreshold, { prefix: false })})`
      : ` (7.5 tola gold @ Rs ${goldRateNum.toFixed(2)}/tola = Rs ${formatRupees(result.nisabThreshold, { prefix: false })})`;

  const explanationBox = (
    <ExplanationBox
      type="islamic"
      romanUrduText={`Aapke kul zakatable assets Rs ${formatRupees(result.totalGrossWealth, { prefix: false })} hain.${goldValuationRoman} Aapki eligible deductions (qarz) Rs ${formatRupees(result.totalDebts, { prefix: false })} hain. Is tarah aapki net zakatable wealth Rs ${formatRupees(result.netZakatableWealth, { prefix: false })} banti hai. Nisab (${nisabLabelRoman}) aaj ke rate par Rs ${formatRupees(result.nisabThreshold, { prefix: false })}${nisabCalcNoteRoman} hai. ${isAbove ? "Aapki wealth nisab se zyada hai, is liye Zakat farz hai." : "Aapki wealth nisab se kam hai, is liye is waqt Zakat farz nahi hai."} 2.5% ke hisab se aapki Zakat Rs ${formatRupees(result.zakatDue, { prefix: false })} banti hai.`}
      englishText={`Your total zakatable assets are Rs ${formatRupees(result.totalGrossWealth, { prefix: false })}.${goldValuationEn} Your eligible deductions (debts) are Rs ${formatRupees(result.totalDebts, { prefix: false })}, giving net zakatable wealth of Rs ${formatRupees(result.netZakatableWealth, { prefix: false })}. The nisab (${nisabLabelEn}) at today's rate is Rs ${formatRupees(result.nisabThreshold, { prefix: false })}${nisabCalcNoteEn}. ${isAbove ? "Your wealth is above the nisab, so Zakat is due." : "Your wealth is below the nisab, so no Zakat is due right now."} At 2.5%, your Zakat due is Rs ${formatRupees(result.zakatDue, { prefix: false })}.`}
      extraBullets={[
        {
          en: "Zakat is due from every adult Muslim who owns wealth at or above nisab for one full lunar year (Hawl).",
          romanUrdu:
            "Zakat har us baligh Musalman par farz hai jis ki daulat nisab ke barabar ya zyada ho aur us par poora ek qamri saal (hawl) guzar chuka ho.",
        },
        {
          en: "Zakat goes to the poor, the needy, and the other groups named in the Quran (9:60) — not to build mosques or pay salaries.",
          romanUrdu:
            "Zakat ghareebon, miskeeno aur Quran (9:60) mein bayan kiye gaye deegar mustahqeen ko di jati hai — masjid banane ya tankhwah dene ke liye nahi.",
        },
      ]}
      referenceContentEn={
        <div className="space-y-1.5">
          <p>• <strong>Quran 9:103</strong> — &quot;Take from their wealth a charity by which you purify them and cause them increase.&quot; (Sahih International translation)</p>
          <p>• <strong>Quran 9:60</strong> — Zakat is for the poor, the needy, and the other eligible groups named in this verse.</p>
          <p>• <strong>Quran 2:43</strong> — &quot;Establish prayer and give Zakat.&quot;</p>
          <p>• <strong>Hadith:</strong> &quot;Islam is built upon five [pillars]… and giving Zakat.&quot; — Sahih al-Bukhari 8; Sahih Muslim 16.</p>
          <p>• <strong>Nisab:</strong> 87.48g gold (7.5 tola) or 612.36g silver (52.5 tola). Hanafi rule in Pakistan: silver nisab for mixed wealth. Read our full <Link href="/methodology" className="text-accent underline font-semibold hover:text-teal-700">Zakat methodology &amp; Nisab derivation</Link>.</p>
          <p>• <strong>Other Islamic Dues:</strong> Also calculate your household <Link href="/fitrana-calculator" className="text-accent underline font-semibold hover:text-teal-700">Fitrana</Link> or agricultural <Link href="/ushr-calculator" className="text-accent underline font-semibold hover:text-teal-700">Ushr on crops</Link>.</p>
          <p>• <strong>Government bank nisab 2026 (Rs 503,529)</strong> is for bank auto-deduction only — do not mix it with personal nisab.</p>
        </div>
      }
      referenceContentRoman={
        <div className="space-y-1.5">
          <p>• <strong>Quran 9:103</strong> — &quot;In ke amwaal mein se sadqa (zakat) wasool karein jis se aap inhein paak karein aur barkat dein.&quot; (Surah At-Tawbah)</p>
          <p>• <strong>Quran 9:60</strong> — Zakat ghareebon, miskeeno aur aayat mein bayan kiye gaye deegar mustahqeen ke liye hai.</p>
          <p>• <strong>Quran 2:43</strong> — &quot;Namaz qaim karo aur zakat ada karo.&quot;</p>
          <p>• <strong>Hadith:</strong> &quot;Islam ki bunyad paanch sutoonon par hai... aur zakat ada karna.&quot; — Sahih al-Bukhari 8; Sahih Muslim 16.</p>
          <p>• <strong>Nisab:</strong> 87.48g sona (7.5 tola) ya 612.36g chandi (52.5 tola). Pakistan mein Hanafi qanoon: mili juli daulat ke liye chandi ka nisab lagta hai. Mukammal <Link href="/methodology" className="text-accent underline font-semibold hover:text-teal-700">Zakat methodology</Link> dekhein.</p>
          <p>• <strong>Deegar Deeni Huqooq:</strong> Ramadan ke liye gharana ka <Link href="/fitrana-calculator" className="text-accent underline font-semibold hover:text-teal-700">Fitrana</Link> ya zameen ki fasal par <Link href="/ushr-calculator" className="text-accent underline font-semibold hover:text-teal-700">Ushr</Link> calculate karein.</p>
          <p>• <strong>Hukoomati bank nisab 2026 (Rs 503,529)</strong> sirf bank ki auto-deduction ke liye hai — zaati nisab se mix na karein.</p>
        </div>
      }
    />
  );

  const breakdownSection = hasAnyInput ? (
    <BreakdownTable
      title="Asset & Wealth Valuation Breakdown"
      subtitle="Sum of all liquid, metal, and business assets minus deductible debts."
      columns={breakdownColumns}
      rows={breakdownRows}
      totalLabel="Net Zakatable Wealth"
      totalValue={formatRupees(result.netZakatableWealth)}
    />
  ) : null;

  const faqRateStatusNote = !isOnline
    ? lang === "roman"
      ? ` (Offline — ${rates.lastUpdatedLabel} ka aakhri mahfooz rate dikhaya ja raha hai; internet aane par live rate khud update ho jayega.)`
      : ` (Offline — showing last saved rate from ${rates.lastUpdatedLabel}; live rate will update automatically once connected.)`
    : isFetching || status !== "live"
      ? lang === "roman"
        ? ` (${rates.lastUpdatedLabel} ka aakhri mahfooz rate — taaza live rate update ho raha hai...)`
        : ` (Showing last saved rate from ${rates.lastUpdatedLabel} — live rate is updating...)`
      : "";

  const exampleGoldVal = roundToPaisa(2 * goldRateNum);
  const exampleGrossVal = roundToPaisa(500000 + exampleGoldVal);
  const exampleNetVal = roundToPaisa(exampleGrossVal - 100000);
  const exampleNisabVal = Math.round(52.5 * silverRateNum);
  const exampleGoldNisabVal = Math.round(7.5 * liveGoldRate);
  const exampleZakatVal = roundToPaisa(exampleNetVal * 0.025);
  const zakatOn1TolaVal = roundToPaisa(liveGoldRate * 0.025);
  const gold10TolaVal = Math.round(10 * liveGoldRate);
  const zakatOn10TolaVal = roundToPaisa(10 * liveGoldRate * 0.025);

  const dynamicContent = {
    ...content,
    howToUseSteps: [
      lang === "roman"
        ? "Apni cash, bank balance, tijarti maal aur investments ki raqam darj karein."
        : "Enter your cash, bank balances, business trade goods, and investment valuations.",
      lang === "roman"
        ? "Gold aur silver ki rates har dafa page kholne par live update hoti hain — hamesha taaza market rates."
        : "Gold and silver rates update live every time you open this page — always the latest international spot rates.",
      lang === "roman"
        ? "Net Zakatable Wealth maloom karne ke liye short-term wajibat / qarze deduct karein."
        : "Add any short-term deductible liabilities/debts to calculate your Net Zakatable Wealth.",
      lang === "roman"
        ? "Check karein ke aapki daulat Nisab se zyada hai, Zakat check karein aur pehle ada ki gayi raqam nikal lein."
        : "Check whether your net wealth crosses the dynamic Nisab threshold, see Zakat due, and subtract any Zakat already paid.",
    ],
    workedExample: {
      ...content.workedExample,
      bulletPoints: [
        "Cash in Hand + Bank: Rs 500,000",
        `Gold: 2 tola @ market rate Rs ${goldRateNum.toFixed(2)}/tola = Rs ${formatRupees(exampleGoldVal, { prefix: false })}${faqRateStatusNote}`,
        `Gross Zakatable Assets = Rs ${formatRupees(exampleGrossVal, { prefix: false })}`,
        "Less Debts to Deduct = Rs 100,000",
        `Net Zakatable Wealth = Rs ${formatRupees(exampleNetVal, { prefix: false })}`,
        `Silver Nisab Threshold (52.5 tola @ Rs ${silverRateNum.toFixed(2)}/tola) = Rs ${formatRupees(exampleNisabVal, { prefix: false })}`,
        `Gold Nisab (7.5 tola) = Rs ${formatRupees(exampleGoldNisabVal, { prefix: false })} — ${lang === "roman" ? "Sona nisab sirf us waqt lagta hai jab aap ke paas sirf sona ho." : "Gold nisab applies if you hold only gold."}`,
        `Status: Zakat Due (Net Wealth Rs ${formatRupees(exampleNetVal, { prefix: false })} exceeds Nisab Rs ${formatRupees(exampleNisabVal, { prefix: false })})`,
        `Zakat Due (2.5%) = Rs ${formatRupees(exampleNetVal, { prefix: false })} × 0.025 = Rs ${formatRupees(exampleZakatVal, { prefix: false })}`,
      ],
    },
    faqs: [
      ...content.faqs,
      {
        question:
          lang === "roman"
            ? "Pakistan mein sonay par Zakat ka nisab kya hai?"
            : "What is the Zakat nisab on gold in Pakistan?",
        answer:
          lang === "roman"
            ? `Sonay ka nisab 7.5 tola hai. Aaj ke live gold rate par yeh Rs ${formatRupees(exampleGoldNisabVal, { prefix: false })} banta hai — upar dikhaya gaya figure market ke saath khud update hota hai. Agar aap ke paas sirf sona hai to is value par pohanchne aur ek lunar saal (hawl) guzarne par 2.5% Zakat wajib hoti hai.${faqRateStatusNote}`
            : `The gold nisab is 7.5 tola of gold. At today's live gold rate it is Rs ${formatRupees(exampleGoldNisabVal, { prefix: false })} — the figure shown above updates automatically with the market. If you hold only gold, Zakat is due at 2.5% once your gold reaches this value and one lunar year (hawl) has passed.${faqRateStatusNote}`,
      },
      {
        question:
          lang === "roman"
            ? "Pakistan mein 1 tola sonay par kitni Zakat wajib hai?"
            : "How much Zakat is due on 1 tola of gold in Pakistan?",
        answer:
          lang === "roman"
            ? `Sonay par Zakat (zakat on gold) uski mojooda maliyat ka 2.5% hoti hai. 1 tola sonay par Zakat aaj ke fi tola rate ka 2.5% banti hai, bashart-e-ke kul daulat nisab tak pohanch jaye aur ek qamri saal (hawl) guzar chuka ho. Aaj ka sonay ka rate: Rs ${formatRupees(liveGoldRate, { prefix: false })}/tola → 1 tola par Zakat = 2.5% × Rs ${formatRupees(liveGoldRate, { prefix: false })} = Rs ${formatRupees(zakatOn1TolaVal, { prefix: false, showPaisaIfDecimal: true })}. Yeh hisab aaj ke live gold rate in Pakistan par mabni hai jo market ke mutabiq khud update hota hai.${faqRateStatusNote}`
            : `Zakat on gold is 2.5% of the gold's current value. 1 tola of gold is Zakat-able at 2.5% of today's gold price per tola, once total wealth reaches nisab and one lunar year (hawl) has passed. Today's gold rate: Rs ${formatRupees(liveGoldRate, { prefix: false })}/tola → Zakat on 1 tola = 2.5% × Rs ${formatRupees(liveGoldRate, { prefix: false })} = Rs ${formatRupees(zakatOn1TolaVal, { prefix: false, showPaisaIfDecimal: true })}. The rate used is today's live gold rate in Pakistan, updated automatically.${faqRateStatusNote}`,
      },
      {
        question:
          lang === "roman"
            ? "Pakistan mein 10 tola sonay par kitni Zakat wajib hai?"
            : "How much Zakat on 10 tola gold is due in Pakistan?",
        answer:
          lang === "roman"
            ? `Sonay par Zakat uski mojooda maliyat ka 2.5% hoti hai. 10 tola sonay ki qeemat 10 × aaj ka fi tola rate hoti hai, aur is par Zakat us raqam ka 2.5% banti hai, bashart-e-ke kul daulat nisab tak pohanch jaye aur ek qamri saal (hawl) guzar chuka ho. Yaad rahe ke 10 tola sonay ke nisab (7.5 tola) se zyada hai, is liye sirf sona hone ki soorat mein bhi yeh nisab pura karta hai (hawl ka asool laagu rahega). Aaj ka sonay ka rate: Rs ${formatRupees(liveGoldRate, { prefix: false })}/tola → 10 tola ki qeemat = 10 × Rs ${formatRupees(liveGoldRate, { prefix: false })} = Rs ${formatRupees(gold10TolaVal, { prefix: false })} → 10 tola par Zakat = 2.5% × Rs ${formatRupees(gold10TolaVal, { prefix: false })} = Rs ${formatRupees(zakatOn10TolaVal, { prefix: false, showPaisaIfDecimal: true })}.${faqRateStatusNote}`
            : `Zakat on gold is 2.5% of the gold's current value. 10 tola of gold is worth 10 × today's gold price per tola, and Zakat on it is 2.5% of that value, once total wealth reaches nisab and one lunar year (hawl) has passed. Note that 10 tola is above the gold nisab of 7.5 tola, so gold-only holdings of 10 tola meet nisab (hawl still applies). Today's gold rate: Rs ${formatRupees(liveGoldRate, { prefix: false })}/tola → 10 tola value = 10 × Rs ${formatRupees(liveGoldRate, { prefix: false })} = Rs ${formatRupees(gold10TolaVal, { prefix: false })} → Zakat on 10 tola = 2.5% × Rs ${formatRupees(gold10TolaVal, { prefix: false })} = Rs ${formatRupees(zakatOn10TolaVal, { prefix: false, showPaisaIfDecimal: true })}.${faqRateStatusNote}`,
      },
      {
        question: "What is the 24k gold rate in Pakistan today?",
        answer:
          lang === "roman"
            ? `Aaj Pakistan mein 24-karat sonay ka live rate is page par dikhaya ja raha hai (fi tola, jo bain-ul-aqwami spot price ke mutabiq live update hota hai). Din ke doran rate tabdeel hota rehta hai, is liye is page par mojood figure hamesha aaj ka live rate hota hai — aur sonay par Zakat uski mojooda maliyat ka 2.5% banti hai, bashart-e-ke kul daulat nisab tak pohanch jaye aur ek qamri saal (hawl) guzar chuka ho. Today's 24k gold rate: Rs ${formatRupees(liveGoldRate, { prefix: false })}/tola → Zakat on 1 tola = 2.5% × Rs ${formatRupees(liveGoldRate, { prefix: false })} = Rs ${formatRupees(zakatOn1TolaVal, { prefix: false, showPaisaIfDecimal: true })}.${faqRateStatusNote}`
            : `The 24-karat gold rate in Pakistan today is shown live on this page (per tola, updated from the international spot price). The rate changes through the day, so the figure on this page is always today's live rate — and Zakat on gold is 2.5% of the gold's current value once wealth reaches nisab and one lunar year (hawl) has passed. Today's 24k gold rate: Rs ${formatRupees(liveGoldRate, { prefix: false })}/tola → Zakat on 1 tola = 2.5% × Rs ${formatRupees(liveGoldRate, { prefix: false })} = Rs ${formatRupees(zakatOn1TolaVal, { prefix: false, showPaisaIfDecimal: true })}.${faqRateStatusNote}`,
      },
      {
        question:
          lang === "roman"
            ? "Pakistan mein fi tola sonay par kitni Zakat wajib hai?"
            : "What is the Zakat on gold per tola in Pakistan?",
        answer:
          lang === "roman"
            ? `Sonay par Zakat uski qeemat ka 2.5% hoti hai, is liye fi tola sonay par Zakat aaj ke fi tola rate ka 2.5% banti hai. Is page par mojood live rate (Rs ${formatRupees(liveGoldRate, { prefix: false })}/tola) par yeh Rs ${formatRupees(liveGoldRate * 0.025, { prefix: false })} (fi tola rate ka 2.5%) banti hai. Zakat sirf us waqt wajib hoti hai jab aapki kul zakatable daulat nisab (mili juli daulat ke liye 52.5 tola chandi, ya sirf sona ho to 7.5 tola sona) tak pohanch jaye aur ek qamri saal (hawl) guzar chuka ho — akela 1 tola sona nisab se kam hai, is liye jab tak aapki kul daulat nisab tak na pohanche is par Zakat farz nahi.${faqRateStatusNote}`
            : `Zakat on gold is 2.5% of the gold's value, so the Zakat on gold per tola is 2.5% of today's per-tola gold price. At the live rate shown on this page (Rs ${formatRupees(liveGoldRate, { prefix: false })}/tola), that is Rs ${formatRupees(liveGoldRate * 0.025, { prefix: false })} (2.5% of the per-tola rate). Zakat is only due when your total zakatable wealth reaches the nisab (the silver nisab of 52.5 tola for mixed wealth, or 7.5 tola of gold if gold is all you hold) and you have held it for a full lunar year (hawl) — one tola on its own is below the gold nisab, so on its own it owes no Zakat unless your combined wealth reaches the nisab.${faqRateStatusNote}`,
      },
      {
        question: "How does this zakat calculator on gold work?",
        answer:
          lang === "roman"
            ? "Upar gold wale khane mein apne gold ka wazan (tola ya gram mein) likhein, ye page usay aaj ke gold rate par value karega jo isi page par dikh raha hai. Gold par Zakat uski value ka 2.5% hota hai, aur ye sirf tab wajib hota hai jab aapki kul zakatable daulat nisab tak pohanch jaye — mixed wealth ke liye chandi ka nisab 52.5 tola, ya agar sirf gold hai to 7.5 tola gold — aur us par pura ek qamri saal (hawl) guzar jaye. Sirf misal ke tor par: 10 tola gold agar misali rate Rs 400,000 per tola ho to uski value Rs 4,000,000 banti hai, to us gold ki Zakat 2.5% of Rs 4,000,000 = Rs 100,000 hogi agar Zakat wajib ho. Is page ka rate latest international spot rate hai, Sarafa ka official rate nahi — agar aapke jeweller ka rate mukhtalif hai to gold ko usi rate par value karein. Ye sirf rehnumai hai; amal se pehle kisi mustanad Mufti ya aalim se tasdeeq kar lein."
            : "Enter the weight of gold you own (in tola or grams) in the gold field above and this page values it at today's gold rate shown on this page. Zakat on gold is 2.5% of the gold's value, and it is only due when your total zakatable wealth reaches the nisab — the silver nisab of 52.5 tola for mixed wealth, or 7.5 tola of gold if gold is all you hold — and a full lunar year (hawl) has passed over it. For example only: 10 tola of gold valued at an example rate of Rs 400,000 per tola is worth Rs 4,000,000, so the Zakat on that gold would be 2.5% of Rs 4,000,000 = Rs 100,000 if Zakat is due. The rate on this page is the latest international spot rate, not the Sarafa official rate — if your jeweller's rate is different, value your gold at that rate instead. This is guidance only; confirm with a qualified Mufti or scholar before acting.",
      },
      {
        question:
          lang === "roman"
            ? "Pakistan mein chandi par kitni Zakat wajib hai?"
            : "How much Zakat is due on silver in Pakistan?",
        answer:
          lang === "roman"
            ? `Chandi par Zakat uski qeemat ka 2.5% hoti hai jab aapki chandi 52.5 tola (612.36 grams) ke nisab tak pohanch jaye aur ek qamri saal (hawl) guzar chuka ho. Misal ke tor par, 1 tola chandi par Zakat fi tola live silver rate ka 2.5% banti hai — upar diya gaya calculator live chandi rate istemal karta hai, is liye hisab hamesha taza hota hai. Pakistan mein Hanafi fiqh ke mutabiq silver nisab by default istemal hota hai kyunki yeh sone ke nisab se kam hai aur zyada logon ko shamil karta hai. Today's live silver rate: Rs ${formatRupees(silverRateNum, { prefix: false })}/tola → Zakat on 1 tola silver = 2.5% × Rs ${formatRupees(silverRateNum, { prefix: false })} = Rs ${formatRupees(roundToPaisa(silverRateNum * 0.025), { prefix: false, showPaisaIfDecimal: true })} → Silver nisab (52.5 tola) = Rs ${formatRupees(Math.round(52.5 * silverRateNum), { prefix: false })}.${faqRateStatusNote}`
            : `Zakat on silver is 2.5% of its value once your silver reaches the nisab of 52.5 tola (612.36 grams) and one lunar year has passed. For example, Zakat on 1 tola of silver is 2.5% of the live silver rate per tola — the calculator above uses the live silver rate, so the figure is always current. In Pakistan the silver nisab is used by default (Hanafi), because it is lower than the gold nisab and covers more people. Today's live silver rate: Rs ${formatRupees(silverRateNum, { prefix: false })}/tola → Zakat on 1 tola silver = 2.5% × Rs ${formatRupees(silverRateNum, { prefix: false })} = Rs ${formatRupees(roundToPaisa(silverRateNum * 0.025), { prefix: false, showPaisaIfDecimal: true })} → Silver nisab (52.5 tola) = Rs ${formatRupees(Math.round(52.5 * silverRateNum), { prefix: false })}.${faqRateStatusNote}`,
      },
      {
        question: "Can overseas Pakistanis use this zakat calculator in rupees?",
        answer:
          lang === "roman"
            ? "Ji haan — UK, USA, UAE, Saudi Arabia aur doosray mulkon mein rehne walay overseas Pakistanis Pakistan mein rakhi hui dolat (bank accounts, sona, chandi, cash aur trade assets) ke liye ye zakat calculator rupees mein istemal kar sakte hain. Zakat net zakatable dolat ka 2.5% hai jab wo nisab (52.5 tola chandi, jo is page par live rupees mein dikhai deta hai) tak pohanch jaye aur aik poora chand saal (hawl) guzar jaye. Apni Pakistan wali dolat uski mojooda rupee value par likhein; agar dolat kisi aur currency mein hai to aaj ke rate par rupees mein convert kar ke likhein. Ye page live international spot gold aur silver rates istemal karta hai, Sarafa rate nahi, is liye adaigi se pehle dikhaya gaya rate check kar lein."
            : "Yes — overseas Pakistanis in the UK, USA, UAE, Saudi Arabia and elsewhere can use this zakat calculator in rupees for wealth held in Pakistan, such as bank accounts, gold, silver, cash and trade assets. Zakat is 2.5% of your net zakatable wealth once it reaches the nisab (52.5 tola of silver, shown live on this page in rupees) and a full lunar year (hawl) has passed. Enter your Pakistan assets at their current rupee value; if you hold wealth in another currency, convert it to rupees at today's rate before entering it. This page uses live international spot gold and silver rates, not the Sarafa rate, so check the rate shown before you pay.",
      },
      {
        question: "How to calculate Zakat? (nisab calculator guide)",
        answer:
          lang === "roman"
            ? "Zakat ka hisab lagane ke liye apna cash, bank savings, gold, silver, business stock aur investments jama karein, qabil-e-katoti qarzay (debts) ghatayein, aur net daulat ko nisab se compare karein. Ye page nisab calculator ka kaam bhi karta hai: chandi ka nisab 52.5 tola (612.36g) aur sonay ka nisab 7.5 tola (87.48g) hai, jo isi page par dikhaye gaye aaj ke live gold aur silver rates par value hota hai. Agar aapki net daulat nisab ke barabar ya us se zyada hai aur ek poora qamri saal (hawl) guzar chuka hai to Zakat net daulat ka 2.5% wajib hoti hai. Yahan istemal kiye gaye rates international spot rates hain jo rupees mein convert kiye gaye hain, Sarafa rates nahi, is liye adaigi se pehle dikhaya gaya rate check kar lein. Ye sirf rehnumai hai; amal se pehle kisi mustanad Mufti ya aalim se tasdeeq kar lein."
            : "To calculate Zakat, add your cash, bank savings, gold, silver, business stock and investments, subtract deductible debts, and compare the net wealth with the nisab. This page works as a nisab calculator as well: the silver nisab is 52.5 tola (612.36g) and the gold nisab is 7.5 tola (87.48g), valued at today's live gold and silver rates shown on this page. If your net wealth is at or above the nisab and one full lunar year (hawl) has passed, Zakat due is 2.5% of the net wealth. The rates used here are international spot rates converted to rupees, not Sarafa rates, so check the rate shown before you pay. This is guidance only; confirm with a qualified Mufti or scholar before acting.",
      },
    ],
  };

  return (
    <CalculatorShell
      content={dynamicContent}
      customTopSection={customTopSection}
      calculatorInputs={calculatorInputs}
      resultPanel={resultPanel}
      calculatorHistory={
        <CalculatorHistory<ZakatInputs>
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
