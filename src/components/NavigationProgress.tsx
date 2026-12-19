"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * Lightweight GPU-composited top progress bar that provides instant (0ms)
 * visual feedback when tapping any calculator card or internal link.
 */
export default function NavigationProgress() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [scale, setScale] = useState(0);
  const prevPathRef = useRef(pathname);
  const rampTimerRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const safetyTimerRef = useRef<number | null>(null);

  const clearTimers = () => {
    if (rampTimerRef.current !== null) {
      window.clearTimeout(rampTimerRef.current);
      rampTimerRef.current = null;
    }
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  };

  useEffect(() => {
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname;
      clearTimers();
      setScale(1);
      hideTimerRef.current = window.setTimeout(() => {
        setVisible(false);
        setScale(0);
      }, 180);
    }
  }, [pathname]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as Element | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) {
        return;
      }

      try {
        const dest = new URL(anchor.href, window.location.href);
        if (dest.origin !== window.location.origin) return;
        const currentUrl = window.location.pathname + window.location.search;
        const nextUrl = dest.pathname + dest.search;
        if (currentUrl === nextUrl) return;

        clearTimers();
        setVisible(true);
        setScale(0.32);

        rampTimerRef.current = window.setTimeout(() => {
          setScale(0.78);
        }, 120);

        safetyTimerRef.current = window.setTimeout(() => {
          setVisible(false);
          setScale(0);
        }, 8000);
      } catch {
        // Ignore malformed URLs
      }
    };

    document.addEventListener("click", handleClick, { capture: true, passive: true });
    return () => {
      clearTimers();
      document.removeEventListener("click", handleClick, { capture: true });
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[100] h-[3px] pointer-events-none bg-transparent print:hidden"
    >
      <div
        className="h-full w-full origin-left bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-400 shadow-[0_0_8px_rgba(15,118,110,0.65)] transition-transform duration-200 ease-out"
        style={{ transform: `scaleX(${scale})` }}
      />
    </div>
  );
}
