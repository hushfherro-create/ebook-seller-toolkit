import { describe, expect, it } from "vitest";
import { FALLBACK_RATES_PER_USD } from "../src/data/fallback-rates";
import {
  convertFromNgn,
  quoteNairaPrice,
  suggestLocalPrice,
  suggestNaira,
} from "../src/lib/pricing";

describe("convertFromNgn", () => {
  it("converts a naira price through the USD rate table", () => {
    const usd = convertFromNgn(FALLBACK_RATES_PER_USD.NGN, FALLBACK_RATES_PER_USD, "USD");
    expect(usd).toBeCloseTo(1, 8);
  });

  it("keeps XOF and XAF aligned when their rates match", () => {
    const xof = convertFromNgn(3500, FALLBACK_RATES_PER_USD, "XOF");
    const xaf = convertFromNgn(3500, FALLBACK_RATES_PER_USD, "XAF");
    expect(xof).toBeCloseTo(xaf, 8);
    expect(xof).toBeGreaterThan(1000);
  });

  it("rejects a missing rate and a non-positive price", () => {
    expect(() => convertFromNgn(0, FALLBACK_RATES_PER_USD, "USD")).toThrow(/greater than zero/);
    expect(() => convertFromNgn(3500, { NGN: 1400 }, "USD")).toThrow(/Missing exchange rate/);
  });
});

describe("suggestLocalPrice", () => {
  it("rounds hard currencies to the nearest .99 price", () => {
    expect(suggestLocalPrice(2.51, "USD")).toBe(2.99);
    expect(suggestLocalPrice(4.2, "GBP")).toBe(3.99);
    expect(suggestLocalPrice(9.99, "EUR")).toBe(9.99);
    expect(suggestLocalPrice(0.4, "CAD")).toBe(0.99);
  });

  it("rounds African list prices to local conventions", () => {
    expect(suggestNaira(3470)).toBe(3500);
    expect(suggestNaira(8200)).toBe(8000);
    expect(suggestLocalPrice(23.2, "GHS")).toBe(25);
    expect(suggestLocalPrice(512, "KES")).toBe(499);
    expect(suggestLocalPrice(86, "ZAR")).toBe(89);
    expect(suggestLocalPrice(1480, "XOF")).toBe(1500);
    expect(suggestLocalPrice(2620, "XAF")).toBe(2500);
  });
});

describe("quoteNairaPrice", () => {
  it("returns an exact conversion and a suggested price for every target currency", () => {
    const quotes = quoteNairaPrice(3500, FALLBACK_RATES_PER_USD);
    expect(quotes).toHaveLength(9);
    for (const quote of quotes) {
      expect(quote.exact).toBeGreaterThan(0);
      expect(quote.suggested).toBeGreaterThan(0);
    }
    const usd = quotes.find((quote) => quote.currency === "USD");
    expect(usd?.suggested).toBe(suggestLocalPrice(usd!.exact, "USD"));
  });
});
