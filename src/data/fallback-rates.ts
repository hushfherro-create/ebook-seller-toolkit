/**
 * Offline last resort, used only when the live APIs and the browser cache
 * are both unavailable. Snapshot from the CC0 currency-api on 29 Dec 2026.
 * Units: how many of each currency equal 1 USD.
 */
export const FALLBACK_RATES_DATE = "2026-12-29";

export const FALLBACK_RATES_PER_USD: Record<string, number> = {
  USD: 1,
  NGN: 1393.86043005,
  GHS: 11.97856606,
  KES: 129.99095937,
  ZAR: 17.8428025,
  XOF: 615.01102325,
  XAF: 615.01102325,
  GBP: 0.78290759,
  CAD: 1.43667655,
  EUR: 0.93757826,
};
