"use client";

import dynamic from "next/dynamic";

/**
 * The floating feedback button is fixed-position UI that is not needed for
 * first paint; splitting it out of the root layout chunk keeps every page's
 * First Load JS smaller. Fixed positioning means no layout shift when the
 * chunk arrives.
 */
const FloatingFeedbackButton = dynamic(() => import("./FloatingFeedbackButton"), {
  ssr: false,
});

export default function DeferredFeedbackButton() {
  return <FloatingFeedbackButton />;
}
