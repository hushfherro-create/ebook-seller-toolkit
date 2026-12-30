export const TARGET_CURRENCIES = [
  "GHS",
  "KES",
  "ZAR",
  "XOF",
  "XAF",
  "USD",
  "GBP",
  "CAD",
  "EUR",
] as const;

export type TargetCurrency = (typeof TARGET_CURRENCIES)[number];

export type CurrencyCode = TargetCurrency | "NGN";

export interface CurrencyInfo {
  code: CurrencyCode;
  name: string;
  market: string;
  /** Digits shown for an exact conversion. */
  exactDigits: number;
  /** Digits shown for a suggested list price. */
  listDigits: number;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyInfo> = {
  NGN: {
    code: "NGN",
    name: "Nigerian naira",
    market: "Nigeria",
    exactDigits: 2,
    listDigits: 0,
  },
  GHS: {
    code: "GHS",
    name: "Ghanaian cedi",
    market: "Ghana",
    exactDigits: 2,
    listDigits: 0,
  },
  KES: {
    code: "KES",
    name: "Kenyan shilling",
    market: "Kenya",
    exactDigits: 2,
    listDigits: 0,
  },
  ZAR: {
    code: "ZAR",
    name: "South African rand",
    market: "South Africa",
    exactDigits: 2,
    listDigits: 0,
  },
  XOF: {
    code: "XOF",
    name: "West African CFA franc",
    market: "Francophone West Africa",
    exactDigits: 0,
    listDigits: 0,
  },
  XAF: {
    code: "XAF",
    name: "Central African CFA franc",
    market: "Francophone Central Africa",
    exactDigits: 0,
    listDigits: 0,
  },
  USD: {
    code: "USD",
    name: "US dollar",
    market: "United States and diaspora",
    exactDigits: 2,
    listDigits: 2,
  },
  GBP: {
    code: "GBP",
    name: "British pound",
    market: "United Kingdom",
    exactDigits: 2,
    listDigits: 2,
  },
  CAD: {
    code: "CAD",
    name: "Canadian dollar",
    market: "Canada",
    exactDigits: 2,
    listDigits: 2,
  },
  EUR: {
    code: "EUR",
    name: "Euro",
    market: "Eurozone",
    exactDigits: 2,
    listDigits: 2,
  },
};

export const EARNINGS_CURRENCIES: CurrencyCode[] = [
  "NGN",
  "GHS",
  "KES",
  "ZAR",
  "XOF",
  "XAF",
  "USD",
  "GBP",
  "CAD",
  "EUR",
];
