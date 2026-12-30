const CHECKLIST_KEY = "launch-kit:checklist:v1";
const PRICE_KEY = "launch-kit:price:v1";
const EARNINGS_KEY = "launch-kit:earnings:v1";
const POSTS_KEY = "launch-kit:posts:v1";

export function readChecklist(): string[] {
  const parsed = readJson<unknown>(CHECKLIST_KEY);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((item): item is string => typeof item === "string");
}

export function writeChecklist(ids: string[]): void {
  writeJson(CHECKLIST_KEY, ids);
}

export function readPriceDraft(): { amount: string } | null {
  const parsed = readJson<{ amount?: unknown }>(PRICE_KEY);
  if (!parsed || typeof parsed.amount !== "string") return null;
  return { amount: parsed.amount };
}

export function writePriceDraft(amount: string): void {
  writeJson(PRICE_KEY, { amount });
}

export interface EarningsDraft {
  preset: string;
  price: string;
  currency: string;
  feePercent: string;
  fixedFee: string;
  commissionPercent: string;
  sales: string;
}

export function readEarningsDraft(): EarningsDraft | null {
  const parsed = readJson<Partial<EarningsDraft>>(EARNINGS_KEY);
  if (!parsed) return null;
  const keys: (keyof EarningsDraft)[] = [
    "preset",
    "price",
    "currency",
    "feePercent",
    "fixedFee",
    "commissionPercent",
    "sales",
  ];
  if (keys.some((key) => typeof parsed[key] !== "string")) return null;
  return parsed as EarningsDraft;
}

export function writeEarningsDraft(draft: EarningsDraft): void {
  writeJson(EARNINGS_KEY, draft);
}

export interface PostsDraft {
  title: string;
  pitch: string;
  audience: string;
  link: string;
}

export function readPostsDraft(): PostsDraft | null {
  const parsed = readJson<Partial<PostsDraft>>(POSTS_KEY);
  if (!parsed) return null;
  if (
    typeof parsed.title !== "string" ||
    typeof parsed.pitch !== "string" ||
    typeof parsed.audience !== "string" ||
    typeof parsed.link !== "string"
  ) {
    return null;
  }
  return parsed as PostsDraft;
}

export function writePostsDraft(draft: PostsDraft): void {
  writeJson(POSTS_KEY, draft);
}

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota and private-mode failures.
  }
}
