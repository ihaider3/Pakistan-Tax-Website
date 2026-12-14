import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Offline — CalculationHub",
  description:
    "You are offline. CalculationHub calculators you have already opened keep working on your device without an internet connection.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function OfflineLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
