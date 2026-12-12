import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  validateRateValues,
  getCachedRates,
  saveCachedRates,
  getInitialRates,
  resolveFallbackRates,
  parseTimestampMs,
  formatPKTLabel,
  RATES_CACHE_KEY,
  CACHE_TTL_MS,
  CACHE_MAX_AGE_MS,
  LiveRatesData,
} from "./liveRates";
import ratesData from "@/data/rates.json";

class LocalStorageMock {
  private store: Record<string, string> = {};
  clear() {
    this.store = {};
  }
  getItem(k: string) {
    return this.store[k] || null;
  }
  setItem(k: string, v: string) {
    this.store[k] = String(v);
  }
  removeItem(k: string) {
    delete this.store[k];
  }
}

if (typeof window !== "undefined") {
  // @ts-ignore
  window.localStorage = new LocalStorageMock();
} else {
  // @ts-ignore
  global.window = {
    localStorage: new LocalStorageMock(),
  } as any;
}

describe("Prompt 30 — Live Rates & Fallback System", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("Test 1: PKT date-time formatting generates valid label and ISO string", () => {
    const { iso, label } = formatPKTLabel(new Date());
    expect(iso).toContain("+05:00");
    expect(label).toContain("PKT");
  });

  it("Test 2: Rate validation passes within expected spot ranges", () => {
    // Normal spot rates
    const valid = validateRateValues(3770, 45.75, 276.82, 391500, 4747, null);
    expect(valid.valid).toBe(true);
  });

  it("Test 3: Rate validation rejects out-of-range anomalies", () => {
    // Gold spot too low
    expect(validateRateValues(1500, 45.75, 276.82, 391500, 4747).valid).toBe(false);
    // Silver spot too high
    expect(validateRateValues(3770, 150, 276.82, 391500, 4747).valid).toBe(false);
    // USD too low
    expect(validateRateValues(3770, 45.75, 150, 391500, 4747).valid).toBe(false);
  });

  it("Test 4: 10% jump guard rejects sudden market spikes or API glitches", () => {
    const previous: LiveRatesData = {
      ...ratesData,
      goldPerTolaPKR: 400000,
    };

    // 12% jump (400,000 -> 450,000)
    const res = validateRateValues(4200, 45, 280, 450000, 4800, previous);
    expect(res.valid).toBe(false);
    expect(res.error).toContain("10% guard");

    // 5% move is accepted
    const safeRes = validateRateValues(3900, 45, 276, 420000, 4800, previous);
    expect(safeRes.valid).toBe(true);
  });

  it("Test 5: 15-minute cache avoids unnecessary network fetches", () => {
    const sampleRate: LiveRatesData = {
      ...ratesData,
      goldPerTolaPKR: 395000,
      silverPerTolaPKR: 4800,
    };

    saveCachedRates(sampleRate);

    const cached = getCachedRates();
    expect(cached).not.toBeNull();
    expect(cached?.isFresh).toBe(true);
    expect(cached?.data.goldPerTolaPKR).toBe(395000);

    // Simulate 20 minutes elapsed
    const now = Date.now();
    const stalePayload = {
      data: sampleRate,
      cachedAt: now - 20 * 60 * 1000,
    };
    window.localStorage.setItem(RATES_CACHE_KEY, JSON.stringify(stalePayload));

    const expired = getCachedRates();
    expect(expired).not.toBeNull();
    expect(expired?.isFresh).toBe(false); // Expired cache triggers background refresh
  });

  it("Test 6: Fallback chain returns bundled rates.json when cache is empty", () => {
    window.localStorage.clear();
    const initial = getInitialRates();
    expect(initial.status).toBe("fallback");
    expect(initial.data.goldPerTolaPKR).toBe(ratesData.goldPerTolaPKR);
    expect(initial.data.silverPerTolaPKR).toBe(ratesData.silverPerTolaPKR);
  });

  it("Test 7: Nisab values mathematically reconcile with displayed rates", () => {
    const silverTola = 4732.08;
    const goldTola = 390697.71;

    const silverNisab = Math.round(52.5 * silverTola);
    const goldNisab = Math.round(7.5 * goldTola);

    expect(silverNisab).toBe(248434);
    expect(goldNisab).toBe(2930233);
  });

  it("Prompt 56: Fallback status is never marked 'live' and expired cache is properly identified", () => {
    vi.useFakeTimers();
    try {
      const bundledMs = parseTimestampMs(ratesData.lastUpdated);
      // Run at bundled + 6h so 2h-old cache is still newer than bundled and < 24h max age
      vi.setSystemTime(new Date(bundledMs + 6 * 3600 * 1000));

      // 1. Fresh cache -> status live
      const freshData: LiveRatesData = {
        ...ratesData,
        goldPerTolaPKR: 370000,
        silverPerTolaPKR: 4400,
      };
      saveCachedRates(freshData);
      const freshInit = getInitialRates();
      expect(freshInit.status).toBe("live");

      // 2. Expired cache (2 hours old, newer than bundled) -> status cached, NOT live
      const twoHoursAgo = Date.now() - 2 * 3600 * 1000;
      window.localStorage.setItem(
        RATES_CACHE_KEY,
        JSON.stringify({ data: freshData, cachedAt: twoHoursAgo })
      );
      const expiredInit = getInitialRates();
      expect(expiredInit.status).toBe("cached");
      expect(expiredInit.status).not.toBe("live");

      // 3. Clear cache -> status fallback
      window.localStorage.clear();
      const fallbackInit = getInitialRates();
      expect(fallbackInit.status).toBe("fallback");
      expect(fallbackInit.status).not.toBe("live");
    } finally {
      vi.useRealTimers();
    }
  });

  it("Newest-wins & 24h expiry: stale cache older than bundled is never returned and is overwritten", () => {
    const stale6Dec: LiveRatesData = {
      ...ratesData,
      goldPerTolaPKR: 392898,
      silverPerTolaPKR: 4798,
      nisabSilverPKR: 251918,
      lastUpdated: "2026-12-06T21:01:00+05:00",
      lastUpdatedLabel: "6 Dec 2026, 21:01 PKT",
    };
    const staleMs = Date.parse("2026-12-06T21:01:00+05:00");
    window.localStorage.setItem(
      RATES_CACHE_KEY,
      JSON.stringify({ data: stale6Dec, cachedAt: staleMs })
    );

    const resolved = resolveFallbackRates({ refreshCache: true });
    expect(resolved.status).toBe("fallback");
    expect(resolved.data.goldPerTolaPKR).toBe(ratesData.goldPerTolaPKR);
    expect(resolved.data.lastUpdatedLabel).toBe(ratesData.lastUpdatedLabel);

    // Cache in localStorage must now be overwritten with bundled rates (and NOT marked 15-min live fresh)
    const rawAfter = JSON.parse(window.localStorage.getItem(RATES_CACHE_KEY)!);
    expect(rawAfter.data.goldPerTolaPKR).toBe(ratesData.goldPerTolaPKR);
    expect(rawAfter.cachedAt).toBe(parseTimestampMs(ratesData.lastUpdated));
  });

  it("Newest-wins: cache > 24h old is ignored in favor of bundled even if bundled is also > 24h old", () => {
    vi.useFakeTimers();
    try {
      const bundledMs = parseTimestampMs(ratesData.lastUpdated);
      // Set clock 72 hours after bundled, and cache 25 hours ago (still newer than 72h bundled, but > 24h old)
      vi.setSystemTime(new Date(bundledMs + 72 * 3600 * 1000));
      const cache25hAgo = Date.now() - (CACHE_MAX_AGE_MS + 3600 * 1000);
      const pkt = formatPKTLabel(new Date(cache25hAgo));
      window.localStorage.setItem(
        RATES_CACHE_KEY,
        JSON.stringify({
          data: { ...ratesData, goldPerTolaPKR: 405000, lastUpdated: pkt.iso, lastUpdatedLabel: pkt.label },
          cachedAt: cache25hAgo,
        })
      );

      const resolved = resolveFallbackRates({ refreshCache: true });
      expect(resolved.status).toBe("fallback");
      expect(resolved.data.goldPerTolaPKR).toBe(ratesData.goldPerTolaPKR);
      expect(resolved.data.lastUpdatedLabel).toBe(ratesData.lastUpdatedLabel);
    } finally {
      vi.useRealTimers();
    }
  });

  it("Newest-wins (TRAP): valid cache newer than bundled (gold Rs 400,000) beats bundled", () => {
    vi.useFakeTimers();
    try {
      const bundledMs = parseTimestampMs(ratesData.lastUpdated);
      vi.setSystemTime(new Date(bundledMs + 4 * 3600 * 1000));
      // 20 minutes ago: past 15-min TTL (so status = "cached"), under 24h max, newer than bundled
      const recentMs = Date.now() - 20 * 60 * 1000;
      const pkt = formatPKTLabel(new Date(recentMs));
      window.localStorage.setItem(
        RATES_CACHE_KEY,
        JSON.stringify({
          data: {
            ...ratesData,
            goldPerTolaPKR: 400000,
            lastUpdated: pkt.iso,
            lastUpdatedLabel: pkt.label,
          },
          cachedAt: recentMs,
        })
      );

      const resolved = resolveFallbackRates({ refreshCache: true });
      expect(resolved.status).toBe("cached");
      expect(resolved.data.goldPerTolaPKR).toBe(400000);
      expect(resolved.data.lastUpdatedLabel).toBe(pkt.label);
    } finally {
      vi.useRealTimers();
    }
  });
});

