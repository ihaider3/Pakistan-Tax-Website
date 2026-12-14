import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const rootDir = path.resolve(__dirname, "../../..");
const read = (rel: string) => fs.readFileSync(path.join(rootDir, rel), "utf8");

describe("Muse speed batch — bundle splitting and deferred telemetry", () => {
  it("calculator pages lazy-load the history widget chunk", () => {
    const pages = [
      "salary-tax-calculator",
      "zakat-calculator",
      "property-tax-calculator",
      "gst-calculator",
      "fitrana-calculator",
      "ushr-calculator",
    ];
    for (const page of pages) {
      const src = read(`src/app/${page}/page.tsx`);
      expect(src, `${page} must use LazyCalculatorHistory`).toContain(
        "@/components/LazyCalculatorHistory"
      );
      expect(src, `${page} must not statically import CalculatorHistory`).not.toContain(
        'from "@/components/CalculatorHistory"'
      );
    }
    const lazy = read("src/components/LazyCalculatorHistory.tsx");
    expect(lazy).toContain('lazy(() => import("./CalculatorHistory"))');
    // Empty history must render nothing so there is no layout shift.
    expect(lazy).toContain("history.length === 0");
  });

  it("homepage below-the-fold widgets are dynamic chunks with SSR kept", () => {
    const home = read("src/app/page.tsx");
    expect(home).toContain('dynamic(() => import("@/components/HomeHowItWorks"))');
    expect(home).toContain('dynamic(() => import("@/components/HomeFaqAccordion"))');
    expect(home).toContain('import("@/components/AdsterraSlot")');
    // SSR must stay on for SEO-visible content and reserved ad space.
    expect(home).not.toContain("ssr: false");
  });

  it("root layout defers feedback button and Vercel Analytics", () => {
    const layout = read("src/app/layout.tsx");
    expect(layout).toContain("DeferredFeedbackButton");
    expect(layout).toContain("DeferredVercelAnalytics");
    expect(layout).not.toContain('from "@/components/FloatingFeedbackButton"');

    const analytics = read("src/components/DeferredVercelAnalytics.tsx");
    expect(analytics).toContain("/_vercel/insights/script.js");
    // Deferred until after load so it never competes with first paint.
    expect(analytics).toContain('addEventListener("load"');
    expect(analytics).toContain("setTimeout");
  });

  it("legacy root PNGs stay deleted (redirects in next.config cover old URLs)", () => {
    expect(fs.existsSync(path.join(rootDir, "public/CalculationHub_Logo_Full.png"))).toBe(false);
    expect(fs.existsSync(path.join(rootDir, "public/CalculationHub_App_Icon.png"))).toBe(false);
    const cfg = read("next.config.ts");
    expect(cfg).toContain("/CalculationHub_Logo_Full.png");
    expect(cfg).toContain("/images/CalculationHub_Logo_Full.webp");
  });
});
