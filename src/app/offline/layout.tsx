import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Offline Mode — CalculationHub",
  description:
    "Offline fallback page for CalculationHub client-side Pakistan tax, Zakat, property, and GST calculators.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function OfflineLayout({ children }: { children: React.ReactNode }) {
  return children;
}
