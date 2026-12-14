"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    va?: (...args: unknown[]) => void;
    vaq?: unknown[][];
  }
}

/**
 * Vercel Web Analytics via the official same-origin script tag, deferred
 * until after window load + idle so it never competes with first paint or
 * calculator hydration. Cookieless page-view counting only; no calculator
 * inputs are ever sent. The @vercel/analytics package is intentionally not
 * used because its current releases conflict with this repo's peer deps.
 */
export default function DeferredVercelAnalytics() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (document.querySelector('script[data-vercel-analytics]')) return;

    let timerId: number | undefined;
    const inject = () => {
      window.va =
        window.va ||
        function (...args: unknown[]) {
          (window.vaq = window.vaq || []).push(args);
        };
      const script = document.createElement("script");
      script.defer = true;
      script.src = "/_vercel/insights/script.js";
      script.dataset.vercelAnalytics = "1";
      document.head.appendChild(script);
    };
    const arm = () => {
      timerId = window.setTimeout(inject, 3500);
    };
    if (document.readyState === "complete") {
      arm();
    } else {
      window.addEventListener("load", arm, { once: true });
    }
    return () => {
      window.removeEventListener("load", arm);
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, []);

  return null;
}
