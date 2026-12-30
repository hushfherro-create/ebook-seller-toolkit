import { describe, expect, it } from "vitest";
import { calculateEarnings } from "../src/lib/earnings";

describe("calculateEarnings", () => {
  it("subtracts the platform fee, fixed fee, and affiliate commission", () => {
    const result = calculateEarnings({
      price: 3500,
      feePercent: 4,
      fixedFee: 50,
      commissionPercent: 20,
      sales: 10,
    });

    expect(result.platformFeePerSale).toBe(190);
    expect(result.affiliatePerSale).toBe(700);
    expect(result.netPerSale).toBe(2610);
    expect(result.grossTotal).toBe(35000);
    expect(result.platformFeeTotal).toBe(1900);
    expect(result.affiliateTotal).toBe(7000);
    expect(result.netTotal).toBe(26100);
    expect(result.sellerSharePercent).toBeCloseTo((2610 / 3500) * 100, 8);
  });

  it("returns zero totals when there are no sales yet", () => {
    const result = calculateEarnings({
      price: 20,
      feePercent: 5,
      fixedFee: 0,
      commissionPercent: 0,
      sales: 0,
    });

    expect(result.netPerSale).toBe(19);
    expect(result.netTotal).toBe(0);
    expect(result.affiliateTotal).toBe(0);
  });

  it("shows a loss when fees and commission exceed the price", () => {
    const result = calculateEarnings({
      price: 100,
      feePercent: 10,
      fixedFee: 50,
      commissionPercent: 50,
      sales: 2,
    });

    expect(result.netPerSale).toBe(-10);
    expect(result.netTotal).toBe(-20);
  });

  it("rejects invalid percentages and fractional sales", () => {
    expect(() =>
      calculateEarnings({
        price: 100,
        feePercent: 140,
        fixedFee: 0,
        commissionPercent: 10,
        sales: 1,
      }),
    ).toThrow(/between 0 and 100/);

    expect(() =>
      calculateEarnings({
        price: 100,
        feePercent: 5,
        fixedFee: 0,
        commissionPercent: 10,
        sales: 1.5,
      }),
    ).toThrow(/whole number/);
  });
});
