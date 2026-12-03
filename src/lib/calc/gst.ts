import { gstRates } from "../rates/gst";
import { roundToPaisa } from "./money";

export type GstMode = "add" | "remove" | "amount_only";

export interface GstCalculationResult {
  inputAmount: number;
  mode: GstMode;
  rate: number; // e.g. 0.18
  ratePercentage: string; // "18%"
  baseAmount: number;
  gstAmount: number;
  furtherTaxApplied: boolean;
  furtherTaxRate: number; // 0.04 when applied, 0 otherwise
  furtherTaxAmount: number;
  totalTaxAmount: number;
  totalAmount: number;
}

/**
 * Calculates federal GST (and optional 4% further tax under Sales Tax Act 1990 s.3(1A)
 * for unregistered / non-active buyers) in integer paisa precision.
 */
export function calculateGst(
  amount: number,
  mode: GstMode = "add",
  ratePercent: number = 18,
  includeFurtherTax: boolean = false
): GstCalculationResult {
  const rate = ratePercent / 100;
  const furtherTaxRate = includeFurtherTax ? gstRates.furtherTaxRate : 0;
  let baseAmount = 0;
  let gstAmount = 0;
  let furtherTaxAmount = 0;
  let totalAmount = 0;

  if (mode === "add") {
    baseAmount = amount;
    gstAmount = roundToPaisa(baseAmount * rate);
    furtherTaxAmount = includeFurtherTax ? roundToPaisa(baseAmount * furtherTaxRate) : 0;
    totalAmount = roundToPaisa(baseAmount + gstAmount + furtherTaxAmount);
  } else if (mode === "remove") {
    totalAmount = amount;
    const combinedRate = rate + furtherTaxRate;
    if (1 + combinedRate !== 0) {
      baseAmount = roundToPaisa(totalAmount / (1 + combinedRate));
      const totalTax = roundToPaisa(totalAmount - baseAmount);
      if (includeFurtherTax) {
        gstAmount = rate > 0 ? Math.min(totalTax, roundToPaisa(baseAmount * rate)) : 0;
        furtherTaxAmount = roundToPaisa(totalTax - gstAmount);
      } else {
        gstAmount = totalTax;
      }
    }
  } else {
    // amount_only (input amount represents the GST paid/collected)
    gstAmount = amount;
    baseAmount = rate > 0 ? roundToPaisa(gstAmount / rate) : 0;
    furtherTaxAmount = includeFurtherTax ? roundToPaisa(baseAmount * furtherTaxRate) : 0;
    totalAmount = roundToPaisa(baseAmount + gstAmount + furtherTaxAmount);
  }

  const totalTaxAmount = roundToPaisa(gstAmount + furtherTaxAmount);
  const ratePercentage = `${ratePercent}%`;

  return {
    inputAmount: amount,
    mode,
    rate,
    ratePercentage,
    baseAmount,
    gstAmount,
    furtherTaxApplied: includeFurtherTax,
    furtherTaxRate,
    furtherTaxAmount,
    totalTaxAmount,
    totalAmount,
  };
}

