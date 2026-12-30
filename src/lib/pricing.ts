import {
  CURRENCIES,
  TARGET_CURRENCIES,
  type CurrencyCode,
  type TargetCurrency,
} from "./currencies";

export type RateTable = Record<string, number>;

export interface PriceQuote {
  currency: TargetCurrency;
  exact: number;
  suggested: number;
}

const CHARM_CURRENCIES = new Set<CurrencyCode>(["USD", "GBP", "CAD", "EUR"]);

export function convertFromNgn(
  amountNgn: number,
  ratesPerUsd: RateTable,
  target: CurrencyCode,
): number {
  const ngnPerUsd = ratesPerUsd.NGN;
  const targetPerUsd = ratesPerUsd[target];
  if (!isPositive(amountNgn)) {
    throw new Error("Enter a price greater than zero.");
  }
  if (!isPositive(ngnPerUsd) || !isPositive(targetPerUsd)) {
    throw new Error(`Missing exchange rate for ${target}.`);
  }
  return amountNgn * (targetPerUsd / ngnPerUsd);
}

export function quoteNairaPrice(
  amountNgn: number,
  ratesPerUsd: RateTable,
): PriceQuote[] {
  return TARGET_CURRENCIES.map((currency) => {
    const exact = convertFromNgn(amountNgn, ratesPerUsd, currency);
    return {
      currency,
      exact,
      suggested: suggestLocalPrice(exact, currency),
    };
  });
}

/**
 * Round a converted amount to a list price that looks intentional in that market.
 * These are guides. A seller can still type any price their store accepts.
 */
export function suggestLocalPrice(amount: number, currency: CurrencyCode): number {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Amount must be greater than zero.");
  }

  if (CHARM_CURRENCIES.has(currency)) {
    return nearestDot99(amount);
  }

  switch (currency) {
    case "NGN":
      return suggestNaira(amount);
    case "GHS":
      return suggestCedi(amount);
    case "KES":
      return suggestShilling(amount);
    case "ZAR":
      return suggestRand(amount);
    case "XOF":
    case "XAF":
      return suggestCfa(amount);
    default:
      return roundTo(amount, CURRENCIES[currency].listDigits);
  }
}

export function suggestNaira(amount: number): number {
  if (amount < 1000) return Math.max(100, Math.round(amount / 50) * 50);
  if (amount < 5000) return Math.max(100, Math.round(amount / 100) * 100);
  return Math.max(500, Math.round(amount / 500) * 500);
}

function suggestCedi(amount: number): number {
  if (amount < 15) return Math.max(1, Math.round(amount));
  return Math.max(5, Math.round(amount / 5) * 5);
}

function suggestShilling(amount: number): number {
  const rounded = Math.max(50, Math.round(amount / 50) * 50);
  if (rounded >= 200 && rounded % 100 === 0) return rounded - 1;
  return rounded;
}

function suggestRand(amount: number): number {
  if (amount < 20) return Math.max(1, Math.round(amount));
  return nearestEndingNine(amount);
}

function suggestCfa(amount: number): number {
  if (amount < 1000) return Math.max(100, Math.round(amount / 100) * 100);
  return Math.max(500, Math.round(amount / 500) * 500);
}

function nearestDot99(amount: number): number {
  if (amount < 0.99) return 0.99;
  const lower = Math.floor(amount) - 0.01;
  const upper = Math.floor(amount) + 0.99;
  const candidates = [lower, upper].filter((value) => value >= 0.99);
  return candidates.reduce((best, candidate) =>
    Math.abs(candidate - amount) < Math.abs(best - amount) ? candidate : best,
  );
}

function nearestEndingNine(amount: number): number {
  const lower = Math.floor((amount + 1) / 10) * 10 - 1;
  const upper = lower + 10;
  const candidates = [lower, upper].filter((value) => value >= 9);
  return candidates.reduce((best, candidate) =>
    Math.abs(candidate - amount) <= Math.abs(best - amount) ? candidate : best,
  );
}

function roundTo(amount: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(amount * factor) / factor;
}

function isPositive(value: number | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}
