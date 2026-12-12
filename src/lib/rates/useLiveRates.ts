"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import ratesData from "@/data/rates.json";
import {
  LiveRatesData,
  getBundledRates,
  getCachedRates,
  resolveFallbackRates,
  fetchLiveRates,
} from "./liveRates";

export type RatesStatus = "live" | "cached" | "fallback";

export function useLiveRates() {
  // Initialize synchronously from bundled rates.json so SSR & first paint match with 0ms block and zero hydration mismatch
  const [rates, setRates] = useState<LiveRatesData>(() => getBundledRates());
  const [status, setStatus] = useState<RatesStatus>("fallback");
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const fetchedRef = useRef<boolean>(false);
  const ratesRef = useRef<LiveRatesData>(rates);
  ratesRef.current = rates;

  const fetchRates = useCallback(async (force: boolean = false) => {
    if (typeof window === "undefined") return;

    // Check cache freshness (and ensure cache is newer than bundled) unless forced
    if (!force) {
      const cached = getCachedRates();
      const resolved = resolveFallbackRates({ refreshCache: true });
      if (resolved.status === "live" && cached && cached.isFresh) {
        setRates(resolved.data);
        setStatus("live");
        setIsFetching(false);
        return;
      }
    }

    setIsFetching(true);
    try {
      const result = await fetchLiveRates(ratesRef.current);
      if (result && result.data) {
        setRates(result.data);
        setStatus("live");
      } else {
        // Fallback to newest non-expired cache or bundled rates.json
        const fallback = resolveFallbackRates({ refreshCache: true });
        setRates(fallback.data);
        setStatus(fallback.status);
      }
    } catch {
      const fallback = resolveFallbackRates({ refreshCache: true });
      setRates(fallback.data);
      setStatus(fallback.status);
    } finally {
      setIsFetching(false);
    }
  }, []);

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;

    // Resolve newest non-expired rates immediately, wiping stale cache if bundled is newer
    const initial = resolveFallbackRates({ refreshCache: true });
    setRates(initial.data);
    setStatus(initial.status);
    ratesRef.current = initial.data;

    if (initial.status !== "live") {
      fetchRates(false);
    } else {
      setIsFetching(false);
    }
  }, [fetchRates]);

  return {
    rates,
    status,
    isFetching,
    refetch: () => fetchRates(true),
  };
}

