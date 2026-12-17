import { ptaRates, PtaTaxSlab } from "../rates/pta";
import { roundToPaisa } from "./money";

export type PtaRegistrationRoute = "cnic" | "passport";
export type PtaFilerStatus = "filer" | "non-filer";

export interface PtaTaxResult {
  usdValue: number;
  usdPkrRate: number;
  route: PtaRegistrationRoute;
  filerStatus: PtaFilerStatus;
  slab: PtaTaxSlab;
  customsValuePkr: number;
  customsDuty: number;
  regulatoryDuty: number;
  salesTaxRate: number;
  salesTaxBasePkr: number;
  salesTax: number;
  handsetLevy: number;
  incomeTax: number;
  totalTax: number;
}

export function findPtaSlab(usdValue: number): PtaTaxSlab {
  for (const slab of ptaRates.slabs) {
    if (slab.maxUsd === null) {
      return slab;
    }
    if (usdValue <= slab.maxUsd) {
      return slab;
    }
  }
  return ptaRates.slabs[ptaRates.slabs.length - 1];
}

/**
 * Computes PTA DIRBS mobile phone registration tax in Pakistan with integer paisa precision:
 * - Customs Value (PKR) = USD Value × USD/PKR rate
 * - Customs Duty = Rs 0 (Exempt — Customs Act Fifth Schedule serial 99/100)
 * - Sales Tax (Sales Tax Act s.2(46)(d)) = (Customs Value PKR + Regulatory Duty) × (18% if <= $500, 25% if > $500)
 * - Income Tax = CNIC Filer amount (doubled for CNIC Non-Filer; Rs 0 on Passport)
 * - Total = Regulatory Duty + Sales Tax + Mobile Handset Levy + Income Tax
 */
export function calculatePtaTax(
  usdValue: number,
  usdPkrRate: number = ptaRates.defaultUsdPkr,
  route: PtaRegistrationRoute = "cnic",
  filerStatus: PtaFilerStatus = "filer"
): PtaTaxResult {
  const safeUsd = usdValue > 0 ? usdValue : 0;
  const safeRate = usdPkrRate > 0 ? usdPkrRate : ptaRates.defaultUsdPkr;
  const slab = findPtaSlab(safeUsd);

  const customsValuePkr = roundToPaisa(safeUsd * safeRate);
  const customsDuty = 0;

  if (safeUsd <= 0) {
    return {
      usdValue: 0,
      usdPkrRate: safeRate,
      route,
      filerStatus,
      slab,
      customsValuePkr: 0,
      customsDuty: 0,
      regulatoryDuty: 0,
      salesTaxRate: slab.salesTaxRate,
      salesTaxBasePkr: 0,
      salesTax: 0,
      handsetLevy: 0,
      incomeTax: 0,
      totalTax: 0,
    };
  }

  const regulatoryDuty = slab.regulatoryDuty;
  const handsetLevy = slab.handsetLevy;
  const salesTaxRate = safeUsd <= 500 ? 0.18 : 0.25;
  const salesTaxBasePkr = roundToPaisa(customsValuePkr + regulatoryDuty);
  const salesTax = roundToPaisa(salesTaxBasePkr * salesTaxRate);

  const incomeTax =
    route === "passport"
      ? 0
      : filerStatus === "non-filer"
        ? slab.incomeTaxCnicFiler * 2
        : slab.incomeTaxCnicFiler;

  const totalTax = roundToPaisa(regulatoryDuty + salesTax + handsetLevy + incomeTax);

  return {
    usdValue: safeUsd,
    usdPkrRate: safeRate,
    route,
    filerStatus,
    slab,
    customsValuePkr,
    customsDuty,
    regulatoryDuty,
    salesTaxRate,
    salesTaxBasePkr,
    salesTax,
    handsetLevy,
    incomeTax,
    totalTax,
  };
}
