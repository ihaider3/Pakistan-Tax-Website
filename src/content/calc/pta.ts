import type { CalculatorPageContent } from "../calcTypes";

export const ptaPageContent: CalculatorPageContent = {
  slug: "pta-tax-calculator",
  title: "PTA Tax Calculator Pakistan 2026-27 — Mobile Phone Tax | CalculationHub",
  metaDescription:
    "Free PTA tax calculator for mobile phones in Pakistan 2026-27. Check CNIC or passport PTA approval tax with slab breakdown, 100% private and no login.",
  h1: "PTA Tax Calculator Pakistan",
  keywords: [
    "pta tax calculator",
    "pta tax calculator pakistan",
    "pta mobile tax calculator 2026",
    "pta tax on cnic vs passport",
    "dirbs mobile registration tax pakistan",
    "fbr mobile phone tax slabs",
  ],
  intro:
    "Calculate your official Pakistan PTA mobile phone registration tax for 2026-27 under FBR S.R.O. 1064(I)/2026. Compare CNIC Filer, CNIC Non-Filer, and Passport registration taxes with line-by-line Regulatory Duty, Sales Tax, Handset Levy, and Income Tax.",
  romanUrduIntro:
    "Ye calculator FBR S.R.O. 1064(I)/2026 ke mutabiq aapke mobile phone par PTA DIRBS registration tax nikalta hai. Phone ki FBR assessed USD value aur exchange rate darj karein aur CNIC (Filer ya Non-Filer) ya Passport ke mutabiq kul tax aur har hissay ki tafseel dekhein.",
  englishIntro:
    "This calculator estimates PTA DIRBS mobile phone registration tax using FBR's USD-based Regulatory Duty, Handset Levy, Sales Tax (18% up to USD 500 or 25% above USD 500), 0% exempt Customs Duty, and Income Tax (CNIC Filer, doubled for Non-Filer, or Rs 0 on Passport).",
  howToUseSteps: [
    "Enter the phone's FBR assessed customs value in USD (not the local Pakistani shop retail price).",
    "Review or adjust the USD/PKR exchange rate (defaults to the site's current exchange rate).",
    "Select your PTA registration route: CNIC or Passport (Passport exempts you from income tax).",
    "If registering on CNIC, select Filer or Non-Filer to view the line-by-line DIRBS tax estimate.",
  ],
  formulaTitle: "FBR PTA Mobile Tax Formula (S.R.O. 1064(I)/2026 & Sales Tax Act s.2(46)(d))",
  formulaDescription:
    "Customs Value (PKR) = USD Value × Exchange Rate. Customs Duty = Rs 0 (Exempt, Fifth Schedule). Sales Tax = (Customs Value PKR + Regulatory Duty) × (18% if ≤ $500, or 25% if > $500). Total PTA Tax = Regulatory Duty + Sales Tax + Handset Levy + Income Tax (CNIC Filer × 1, Non-Filer × 2, Passport = Rs 0).",
  workedExample: {
    title: "Worked Example: USD 300 Phone @ Rs 280/USD (CNIC Filer vs Passport)",
    description: "Step-by-step PTA registration tax breakdown for the Above $200 – $350 bracket:",
    bulletPoints: [
      "Assessed Customs Value = USD 300 × Rs 280 = Rs 84,000",
      "Customs Duty (Fifth Schedule serial 99/100) = Rs 0 (Exempt)",
      "Regulatory Duty (S.R.O. 1064(I)/2026, $201–$350 bracket) = Rs 8,800",
      "Sales Tax @ 18% (≤ $500) = (Rs 84,000 + Rs 8,800) × 18% = Rs 16,704",
      "Mobile Handset Levy = Rs 1,800",
      "Income Tax: Rs 970 (CNIC Filer) | Rs 1,940 (CNIC Non-Filer) | Rs 0 (Passport)",
      "Total Payable Estimate: Rs 28,274 (CNIC Filer) | Rs 27,304 (Passport)",
    ],
  },
  faqs: [
    {
      question: "How much is PTA tax on a mobile phone in Pakistan?",
      answer:
        "PTA mobile phone tax in Pakistan depends on the phone's FBR assessed USD value across 7 brackets under S.R.O. 1064(I)/2026: fixed Regulatory Duty ranges from Rs 240 (up to $30) to Rs 17,600 (above $500), Mobile Handset Levy runs from Rs 100 to Rs 16,000 (above $700), CNIC Filer Income Tax ranges from Rs 100 to Rs 11,500 (doubled for Non-Filer, Rs 0 on Passport), plus Sales Tax at 18% up to $500 or 25% above $500 on (Customs Value PKR + Regulatory Duty). Customs duty is 0% exempt.",
    },
    {
      question: "Is PTA tax different for filer and non-filer?",
      answer:
        "Yes, when registering on a CNIC, the Income Tax component is doubled for a Non-Filer compared to an Active Taxpayer (Filer) — for example, in the above-$500 brackets, CNIC Filer Income Tax is Rs 11,500 while Non-Filer Income Tax is Rs 23,000. Regulatory Duty, Sales Tax, Handset Levy, and the 0% Customs Duty remain identical.",
    },
    {
      question: "Do I pay PTA tax on passport or CNIC?",
      answer:
        "You can register a phone through DIRBS on either your CNIC or an international Passport (typically within the eligible arrival window). On the Passport route, the Income Tax component is Rs 0, whereas on CNIC you pay the applicable Filer or Non-Filer Income Tax on top of Regulatory Duty, Sales Tax, and Handset Levy.",
    },
    {
      question: "Why is my DIRBS PSID amount different from this calculator?",
      answer:
        "FBR calculates tax on its own assessed customs value of the phone, not the retail shop price. The final payable amount is always what appears on the official DIRBS PSID slip — this calculator provides an estimate only. Small differences can also happen if FBR uses a different assessed USD valuation for your exact model or storage variant or updates the daily customs exchange rate.",
    },
    {
      question: "Is customs duty charged on smartphones in Pakistan?",
      answer:
        "No — smartphones and cellular mobile phones are exempt from standard Customs Duty (0%) under Serial No. 99/100 of the Fifth Schedule to the Customs Act 1969, so the Customs Duty line is Rs 0 in your PTA tax breakdown.",
    },
    {
      question: "How to check PTA tax on mobile? (PTA tax check online)",
      answer:
        'For a PTA tax check online, first estimate the amount with this calculator, then confirm the final payable figure on PTA\'s DIRBS system at dirbs.pta.gov.pk, by dialling *8484#, or by sending your IMEI by SMS to 8484 — the DIRBS PSID amount is the final one. Dial *#06# on your phone to see its 15-digit IMEI, then send that IMEI by SMS to 8484 — PTA replies with the phone\'s DIRBS status. You can also check the same IMEI free on PTA\'s DIRBS website (dirbs.pta.gov.pk) or in the official DVS app. If the reply says "Compliant", the phone is PTA approved and no tax is due. If it is not registered, use this calculator to estimate the tax, then register through DIRBS (dirbs.pta.gov.pk/drs or *8484#) — the final payable amount is always the one on the official DIRBS PSID slip.',
    },
  ],
  source: "Federal Board of Revenue (FBR) / PTA DIRBS",
  sourceDocument:
    "FBR S.R.O. 1064(I)/2026, Customs Act Fifth Schedule (Serial 99/100), Sales Tax Act 1990 s.2(46)(d)",
  lastVerified: "17 Dec 2026",
  disclaimer:
    "FBR calculates tax on its own assessed customs value of the phone, not the retail shop price. The final payable amount is always what appears on the official DIRBS PSID slip — this calculator provides an estimate only.",
};
