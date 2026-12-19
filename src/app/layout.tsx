import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import DeferredFeedbackButton from "@/components/DeferredFeedbackButton";
import DeferredVercelAnalytics from "@/components/DeferredVercelAnalytics";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import { LanguageProvider } from "@/components/LanguageContext";
import { SiteContentProvider } from "@/components/SiteContentContext";
import { PwaProvider } from "@/components/PwaInstallPrompt";
import { getSiteContentOverrides } from "@/lib/content/contentServer";
import DeferredSpeedInsights from "@/components/DeferredSpeedInsights";
import NavigationProgress from "@/components/NavigationProgress";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
  fallback: ["-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
});

import { siteUrl } from "@/config/site";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "CalculationHub | Free Financial & Islamic Calculators",
    template: "%s",
  },
  description:
    "Free Pakistan tax, Zakat, property & GST calculators. Instant results with slab breakdown in English and Roman Urdu. No login, 100% private client-side.",
  keywords: [
    "pakistan tax calculator",
    "salary tax calculator pakistan",
    "zakat calculator pakistan",
    "gst calculator pakistan",
    "property tax calculator pakistan",
    "fitrana calculator pakistan",
    "fbr tax slabs 2026-27",
  ],
  authors: [{ name: "CalculationHub Team" }],
  creator: "CalculationHub",
  publisher: "CalculationHub",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Calc Hub",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    type: "website",
    locale: "en_PK",
    url: siteUrl,
    siteName: "CalculationHub",
    title: "CalculationHub | Free Financial & Islamic Calculators",
    description:
      "Free Pakistan tax, Zakat, property & GST calculators. Instant results with slab breakdown in English and Roman Urdu. No login, 100% private client-side.",
    images: [
      {
        url: "/images/og-share-1200x630.png",
        width: 1200,
        height: 630,
        alt: "CalculationHub",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CalculationHub | Free Financial & Islamic Calculators",
    description:
      "Free Pakistan tax, Zakat, property & GST calculators. Instant results with slab breakdown in English and Roman Urdu. No login, 100% private client-side.",
    images: ["/images/og-share-1200x630.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    google: "googleb95bc473fa354448",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0B2A4A",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialContent = await getSiteContentOverrides();

  return (
    <html lang="en-PK" suppressHydrationWarning className={`overflow-x-clip ${inter.variable}`}>
      <body suppressHydrationWarning className="min-h-screen flex flex-col bg-white text-appText font-sans selection:bg-accent-soft selection:text-accent overflow-x-clip w-full">
        <Script
          id="meta-pixel-and-ads"
          strategy="lazyOnload"
          dangerouslySetInnerHTML={{
            __html: `!function(f,n){if(!f.fbq){n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[]}fbq('init', '1774525983843690');fbq('track', 'PageView');var loaded=false,tid;function inject3p(){if(loaded)return;loaded=true;if(tid)clearTimeout(tid);window.removeEventListener('scroll',onScroll);var b=document;var a=b.createElement('script');a.async=true;a.crossOrigin='anonymous';a.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9434774796732008';b.head.appendChild(a);setTimeout(function(){var t=b.createElement('script');t.async=true;t.src='https://connect.facebook.net/en_US/fbevents.js';b.head.appendChild(t);},450);}function load3p(){if(loaded)return;if(typeof window.requestIdleCallback==='function'){window.requestIdleCallback(inject3p,{timeout:1500});}else{setTimeout(inject3p,120);}}function onScroll(){window.removeEventListener('scroll',onScroll);load3p();}window.addEventListener('scroll',onScroll,{passive:true,once:true});function arm(){tid=setTimeout(load3p,15000);}if(document.readyState==='complete'){arm();}else{window.addEventListener('load',arm,{once:true});}}(window);`,
          }}
        />
        <noscript
          dangerouslySetInnerHTML={{
            __html: `<img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=1774525983843690&ev=PageView&noscript=1" alt="" />`,
          }}
        />
        <SiteContentProvider initialContent={initialContent}>
          <LanguageProvider>
            <PwaProvider>
              <NavigationProgress />
              <AnalyticsTracker />
              <Header />
              <main className="flex-1">{children}</main>
              <Footer initialContent={initialContent} />
              <DeferredFeedbackButton />
              <DeferredSpeedInsights />
              <DeferredVercelAnalytics />
            </PwaProvider>
          </LanguageProvider>
        </SiteContentProvider>
      </body>
    </html>
  );
}
