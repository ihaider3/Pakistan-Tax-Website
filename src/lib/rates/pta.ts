import ratesData from "@/data/rates.json";
import { RatesMetadata } from "./salary-2026-27";

export interface PtaTaxSlab {
  id: string;
  minUsd: number;
  maxUsd: number | null;
  label: string;
  regulatoryDuty: number; // PKR
  handsetLevy: number; // PKR
  incomeTaxCnicFiler: number; // PKR (double for CNIC non-filer, 0 for Passport)
  salesTaxRate: number; // 0.18 up to USD 500, 0.25 above USD 500
}

export const ptaRates = {
  metadata: {
    source: "Federal Board of Revenue (FBR) & Pakistan Telecommunication Authority (PTA)",
    sourceDocument:
      "FBR S.R.O. 1064(I)/2026 (Regulatory Duty), Customs Act Fifth Schedule Serial 99/100 (0% Customs Duty), Sales Tax Act 1990 s.2(46)(d)",
    lastVerified: "17 Dec 2026",
    notes:
      "FBR assesses tax on its customs-assessed phone value in USD converted at the applicable USD/PKR rate, not the local retail price. Final payable duty is always shown on the DIRBS PSID slip.",
  } as RatesMetadata,
  defaultUsdPkr: typeof ratesData.usdPkr === "number" && ratesData.usdPkr > 0 ? ratesData.usdPkr : 277.26,
  customsDutyRate: 0, // Exempt under Customs Act Fifth Schedule serial 99/100
  slabs: [
    {
      id: "up-to-30",
      minUsd: 0,
      maxUsd: 30,
      label: "Up to USD 30",
      regulatoryDuty: 240,
      handsetLevy: 100,
      incomeTaxCnicFiler: 100,
      salesTaxRate: 0.18,
    },
    {
      id: "30-to-100",
      minUsd: 30,
      maxUsd: 100,
      label: "Above USD 30 – 100",
      regulatoryDuty: 2400,
      handsetLevy: 200,
      incomeTaxCnicFiler: 100,
      salesTaxRate: 0.18,
    },
    {
      id: "100-to-200",
      minUsd: 100,
      maxUsd: 200,
      label: "Above USD 100 – 200",
      regulatoryDuty: 6000,
      handsetLevy: 200,
      incomeTaxCnicFiler: 100,
      salesTaxRate: 0.18,
    },
    {
      id: "200-to-350",
      minUsd: 200,
      maxUsd: 350,
      label: "Above USD 200 – 350",
      regulatoryDuty: 8800,
      handsetLevy: 1800,
      incomeTaxCnicFiler: 970,
      salesTaxRate: 0.18,
    },
    {
      id: "350-to-500",
      minUsd: 350,
      maxUsd: 500,
      label: "Above USD 350 – 500",
      regulatoryDuty: 12000,
      handsetLevy: 4000,
      incomeTaxCnicFiler: 5000,
      salesTaxRate: 0.18,
    },
    {
      id: "500-to-700",
      minUsd: 500,
      maxUsd: 700,
      label: "Above USD 500 – 700",
      regulatoryDuty: 17600,
      handsetLevy: 8000,
      incomeTaxCnicFiler: 11500,
      salesTaxRate: 0.25,
    },
    {
      id: "above-700",
      minUsd: 700,
      maxUsd: null,
      label: "Above USD 700",
      regulatoryDuty: 17600,
      handsetLevy: 16000,
      incomeTaxCnicFiler: 11500,
      salesTaxRate: 0.25,
    },
  ] as PtaTaxSlab[],
};
