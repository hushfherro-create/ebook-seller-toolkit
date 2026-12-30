import { CURRENCIES, type CurrencyCode } from "./currencies";

const SYMBOLS: Record<CurrencyCode, string> = {
  NGN: "₦",
  GHS: "GH₵",
  KES: "KSh ",
  ZAR: "R",
  XOF: "",
  XAF: "",
  USD: "$",
  GBP: "£",
  CAD: "CA$",
  EUR: "€",
};

export function formatMoney(
  amount: number,
  currency: CurrencyCode,
  digits = CURRENCIES[currency].exactDigits,
): string {
  const formatted = new Intl.NumberFormat("en-NG", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(amount);

  if (currency === "XOF") return `${formatted} XOF`;
  if (currency === "XAF") return `${formatted} XAF`;
  return `${SYMBOLS[currency]}${formatted}`;
}

export function parseAmount(raw: string): number | null {
  const cleaned = raw.trim().replace(/,/g, "").replace(/\s/g, "");
  if (!cleaned) return null;
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return null;
  const value = Number(cleaned);
  if (!Number.isFinite(value)) return null;
  return value;
}
