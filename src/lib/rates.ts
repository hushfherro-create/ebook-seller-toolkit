import {
  FALLBACK_RATES_DATE,
  FALLBACK_RATES_PER_USD,
} from "../data/fallback-rates";
import type { RateTable } from "./pricing";

export type RateSource =
  | "live-currency-api"
  | "live-exchange-rate-api"
  | "cache"
  | "fallback";

export interface RateSnapshot {
  ratesPerUsd: RateTable;
  asOf: string;
  source: RateSource;
  fetchedAt: number;
}

const CACHE_KEY = "launch-kit:rates:v1";
const FRESH_MS = 12 * 60 * 60 * 1000;
const REQUIRED = ["NGN", "GHS", "KES", "ZAR", "XOF", "XAF", "USD", "GBP", "CAD", "EUR"];

const CURRENCY_API_URLS = [
  "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.min.json",
  "https://latest.currency-api.pages.dev/v1/currencies/usd.min.json",
];

const EXCHANGE_RATE_API_URL = "https://open.er-api.com/v6/latest/USD";

export function sourceLabel(source: RateSource): string {
  switch (source) {
    case "live-currency-api":
      return "Live rates";
    case "live-exchange-rate-api":
      return "Live rates";
    case "cache":
      return "Saved rates";
    case "fallback":
      return "Offline fallback rates";
  }
}

export function readCachedRates(): RateSnapshot | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RateSnapshot;
    if (!isSnapshot(parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function fallbackSnapshot(): RateSnapshot {
  return {
    ratesPerUsd: { ...FALLBACK_RATES_PER_USD },
    asOf: FALLBACK_RATES_DATE,
    source: "fallback",
    fetchedAt: 0,
  };
}

export async function loadRates(options?: {
  forceRefresh?: boolean;
}): Promise<RateSnapshot> {
  const cached = readCachedRates();
  const cacheIsFresh =
    cached !== null && Date.now() - cached.fetchedAt < FRESH_MS;

  if (cached && cacheIsFresh && !options?.forceRefresh) {
    return { ...cached, source: "cache" };
  }

  const live = await fetchLiveRates();
  if (live) {
    writeCache(live);
    return live;
  }

  if (cached) {
    return { ...cached, source: "cache" };
  }

  return fallbackSnapshot();
}

async function fetchLiveRates(): Promise<RateSnapshot | null> {
  for (const url of CURRENCY_API_URLS) {
    const snapshot = await fetchCurrencyApi(url);
    if (snapshot) return snapshot;
  }
  return fetchExchangeRateApi();
}

async function fetchCurrencyApi(url: string): Promise<RateSnapshot | null> {
  try {
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) return null;
    const data = (await response.json()) as {
      date?: string;
      usd?: Record<string, number>;
    };
    if (!data.date || !data.usd) return null;
    const rates = normalizeRates(data.usd);
    if (!rates) return null;
    return {
      ratesPerUsd: rates,
      asOf: data.date,
      source: "live-currency-api",
      fetchedAt: Date.now(),
    };
  } catch {
    return null;
  }
}

async function fetchExchangeRateApi(): Promise<RateSnapshot | null> {
  try {
    const response = await fetch(EXCHANGE_RATE_API_URL, { cache: "no-store" });
    if (!response.ok) return null;
    const data = (await response.json()) as {
      result?: string;
      time_last_update_utc?: string;
      rates?: Record<string, number>;
    };
    if (data.result !== "success" || !data.rates || !data.time_last_update_utc) {
      return null;
    }
    const rates = normalizeRates(data.rates);
    if (!rates) return null;
    return {
      ratesPerUsd: rates,
      asOf: formatApiDate(data.time_last_update_utc),
      source: "live-exchange-rate-api",
      fetchedAt: Date.now(),
    };
  } catch {
    return null;
  }
}

function normalizeRates(input: Record<string, number>): RateTable | null {
  const rates: RateTable = { USD: 1 };
  for (const code of REQUIRED) {
    const value = input[code] ?? input[code.toLowerCase()];
    if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
      return null;
    }
    rates[code] = value;
  }
  return rates;
}

function formatApiDate(utc: string): string {
  const parsed = new Date(utc);
  if (Number.isNaN(parsed.getTime())) return utc;
  return parsed.toISOString().slice(0, 10);
}

function writeCache(snapshot: RateSnapshot): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(snapshot));
  } catch {
    // Private mode or a full store should not break the calculator.
  }
}

function isSnapshot(value: RateSnapshot): boolean {
  return (
    !!value &&
    typeof value.asOf === "string" &&
    typeof value.fetchedAt === "number" &&
    !!value.ratesPerUsd &&
    normalizeRates(value.ratesPerUsd) !== null
  );
}
