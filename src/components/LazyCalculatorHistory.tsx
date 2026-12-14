"use client";

import React, { Suspense, lazy } from "react";
import type { HistoryEntry } from "@/lib/history/types";

const CalculatorHistory = lazy(() => import("./CalculatorHistory"));

interface LazyCalculatorHistoryProps<TInputs = Record<string, unknown>> {
  history: HistoryEntry<TInputs>[];
  onRestore: (inputs: TInputs) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
  className?: string;
}

/**
 * History UI only exists when the visitor has saved calculations on this
 * device, so its chunk is loaded on demand instead of shipping in every
 * calculator page's First Load JS. Empty history renders nothing, exactly
 * like the underlying component, so there is no layout change.
 */
export default function LazyCalculatorHistory<TInputs = Record<string, unknown>>(
  props: LazyCalculatorHistoryProps<TInputs>
) {
  if (!props.history || props.history.length === 0) {
    return null;
  }
  const History = CalculatorHistory as React.ComponentType<
    LazyCalculatorHistoryProps<TInputs>
  >;
  return (
    <Suspense fallback={null}>
      <History {...props} />
    </Suspense>
  );
}
