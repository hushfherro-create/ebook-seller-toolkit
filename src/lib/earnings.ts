export interface EarningsInput {
  price: number;
  feePercent: number;
  fixedFee: number;
  commissionPercent: number;
  sales: number;
}

export interface EarningsResult {
  platformFeePerSale: number;
  affiliatePerSale: number;
  netPerSale: number;
  grossTotal: number;
  platformFeeTotal: number;
  affiliateTotal: number;
  netTotal: number;
  sellerSharePercent: number;
}

export interface PlatformPreset {
  id: string;
  label: string;
  feePercent: number;
  /** Fixed fee in the sale currency. Use 0 when the fixed fee is in another currency. */
  fixedFee: number;
  note: string;
}

export const PLATFORM_PRESETS: PlatformPreset[] = [
  {
    id: "custom",
    label: "Custom fee",
    feePercent: 5,
    fixedFee: 0,
    note: "Enter the fee shown on your own store.",
  },
  {
    id: "selar-ngn",
    label: "Selar, naira sales",
    feePercent: 4,
    fixedFee: 50,
    note: "Selar lists 4% + ₦50 on naira sales. Confirm the current fee on Selar before you publish a price.",
  },
  {
    id: "selar-usd",
    label: "Selar, dollar sales",
    feePercent: 7,
    fixedFee: 0.5,
    note: "Selar lists 7% + $0.50 on dollar sales. Confirm the current fee on Selar before you publish a price.",
  },
  {
    id: "payhip-free",
    label: "Payhip Free",
    feePercent: 5,
    fixedFee: 0,
    note: "Payhip Free lists a 5% transaction fee. Stripe or PayPal processing is charged separately.",
  },
  {
    id: "payhip-plus",
    label: "Payhip Plus",
    feePercent: 2,
    fixedFee: 0,
    note: "Payhip Plus lists a 2% transaction fee, plus a monthly plan. Processing is charged separately.",
  },
  {
    id: "gumroad",
    label: "Gumroad direct sale",
    feePercent: 10,
    fixedFee: 0,
    note: "Gumroad lists 10% + $0.50 on a direct sale, and card processing is extra. Add those extras in the fixed fee if you sell in dollars.",
  },
];

export function calculateEarnings(input: EarningsInput): EarningsResult {
  const price = requireNonNegative(input.price, "Price");
  const feePercent = requirePercent(input.feePercent, "Platform fee");
  const fixedFee = requireNonNegative(input.fixedFee, "Fixed fee");
  const commissionPercent = requirePercent(
    input.commissionPercent,
    "Affiliate commission",
  );
  const sales = requireSales(input.sales);

  if (price === 0) {
    throw new Error("Enter a price greater than zero.");
  }

  const platformFeePerSale = price * (feePercent / 100) + fixedFee;
  const affiliatePerSale = price * (commissionPercent / 100);
  const netPerSale = price - platformFeePerSale - affiliatePerSale;

  return {
    platformFeePerSale,
    affiliatePerSale,
    netPerSale,
    grossTotal: price * sales,
    platformFeeTotal: platformFeePerSale * sales,
    affiliateTotal: affiliatePerSale * sales,
    netTotal: netPerSale * sales,
    sellerSharePercent: (netPerSale / price) * 100,
  };
}

function requireNonNegative(value: number, label: string): number {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${label} must be zero or more.`);
  }
  return value;
}

function requirePercent(value: number, label: string): number {
  if (!Number.isFinite(value) || value < 0 || value > 100) {
    throw new Error(`${label} must be between 0 and 100.`);
  }
  return value;
}

function requireSales(value: number): number {
  if (!Number.isFinite(value) || value < 0 || !Number.isInteger(value)) {
    throw new Error("Number of sales must be a whole number, zero or more.");
  }
  return value;
}
