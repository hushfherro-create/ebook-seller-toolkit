import "./styles.css";
import { CHECKLIST, CHECKLIST_ITEM_IDS } from "./data/checklist";
import {
  generateCaptions,
  validateCaptionInput,
  type Caption,
  type CaptionLanguage,
} from "./lib/captions";
import { CURRENCIES, EARNINGS_CURRENCIES, type CurrencyCode } from "./lib/currencies";
import {
  calculateEarnings,
  PLATFORM_PRESETS,
  type EarningsResult,
} from "./lib/earnings";
import { formatMoney, parseAmount } from "./lib/money";
import { quoteNairaPrice, suggestLocalPrice } from "./lib/pricing";
import { loadRates, sourceLabel, type RateSnapshot } from "./lib/rates";
import {
  readChecklist,
  readEarningsDraft,
  readPostsDraft,
  readPriceDraft,
  writeChecklist,
  writeEarningsDraft,
  writePostsDraft,
  writePriceDraft,
} from "./lib/storage";

const TOOLS = ["price", "earnings", "posts", "checklist"] as const;
type ToolId = (typeof TOOLS)[number];

let rates: RateSnapshot | null = null;
let captions: Caption[] = [];
let captionLanguage: CaptionLanguage | "both" = "en";
let toastTimer = 0;

const priceInput = required<HTMLInputElement>("#price-ngn");
const priceError = required<HTMLElement>("#price-error");
const priceResults = required<HTMLElement>("#price-results");
const rateStatus = required<HTMLElement>("#rate-status");
const earningsForm = required<HTMLFormElement>("#earnings-form");
const earningsError = required<HTMLElement>("#earnings-error");
const earningsResults = required<HTMLElement>("#earnings-results");
const presetSelect = required<HTMLSelectElement>("#preset");
const presetNote = required<HTMLElement>("#preset-note");
const currencySelect = required<HTMLSelectElement>("#earn-currency");
const postsForm = required<HTMLFormElement>("#posts-form");
const postsError = required<HTMLElement>("#posts-error");
const postResults = required<HTMLElement>("#post-results");
const checklistGroups = required<HTMLElement>("#checklist-groups");
const checklistProgress = required<HTMLElement>("#checklist-progress");
const checklistBar = required<HTMLElement>("#checklist-bar");
const toast = required<HTMLElement>("#toast");

init();

function init(): void {
  fillPresets();
  fillCurrencies();
  restoreDrafts();
  renderChecklist();
  bindNavigation();
  bindPrice();
  bindEarnings();
  bindPosts();
  bindChecklist();
  showTool(toolFromHash(), false);
  void refreshRates(false);
  updatePrice();
  updateEarnings();
}

function bindNavigation(): void {
  window.addEventListener("hashchange", () => showTool(toolFromHash(), true));
  document.querySelectorAll<HTMLAnchorElement>("[data-tool]").forEach((link) => {
    link.addEventListener("click", () => {
      const tool = link.dataset.tool;
      if (isTool(tool)) showTool(tool, true);
    });
  });
}

function bindPrice(): void {
  const saved = readPriceDraft();
  if (saved?.amount) priceInput.value = saved.amount;
  else priceInput.value = "3500";

  required<HTMLFormElement>("#price-form").addEventListener("submit", (event) => {
    event.preventDefault();
    updatePrice();
  });

  priceInput.addEventListener("input", () => {
    writePriceDraft(priceInput.value);
    updatePrice();
  });

  document.querySelectorAll<HTMLButtonElement>("[data-price]").forEach((button) => {
    button.addEventListener("click", () => {
      priceInput.value = button.dataset.price ?? "";
      writePriceDraft(priceInput.value);
      updatePrice();
      priceInput.focus();
    });
  });

  required<HTMLButtonElement>("#refresh-rates").addEventListener("click", () => {
    void refreshRates(true);
  });
}

function bindEarnings(): void {
  earningsForm.addEventListener("submit", (event) => {
    event.preventDefault();
    updateEarnings();
  });

  earningsForm.addEventListener("input", (event) => {
    const target = event.target;
    const feeField =
      target instanceof HTMLInputElement &&
      (target.id === "fee-percent" || target.id === "fixed-fee");
    if (feeField && presetSelect.value !== "custom") {
      presetSelect.value = "custom";
      presetNote.textContent = presetById("custom").note;
    }
    persistEarnings();
    updateEarnings();
  });

  presetSelect.addEventListener("change", () => {
    applyPreset(presetSelect.value);
    persistEarnings();
    updateEarnings();
  });

  currencySelect.addEventListener("change", () => {
    persistEarnings();
    updateEarnings();
  });
}

function bindPosts(): void {
  postsForm.addEventListener("submit", (event) => {
    event.preventDefault();
    writePosts();
  });

  document.querySelectorAll<HTMLButtonElement>("[data-lang]").forEach((button) => {
    button.addEventListener("click", () => {
      const lang = button.dataset.lang;
      if (lang === "en" || lang === "fr" || lang === "both") {
        captionLanguage = lang;
        document.querySelectorAll<HTMLButtonElement>("[data-lang]").forEach((item) => {
          item.setAttribute("aria-pressed", String(item.dataset.lang === lang));
        });
        renderCaptions();
      }
    });
  });
}

function bindChecklist(): void {
  checklistGroups.addEventListener("change", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || target.type !== "checkbox") return;
    const checked = [...checklistGroups.querySelectorAll<HTMLInputElement>("input:checked")].map(
      (input) => input.value,
    );
    writeChecklist(checked);
    updateChecklistProgress(checked.length);
  });

  required<HTMLButtonElement>("#reset-checklist").addEventListener("click", () => {
    const confirmed = window.confirm("Clear every ticked item on this device?");
    if (!confirmed) return;
    writeChecklist([]);
    renderChecklist();
  });
}

async function refreshRates(forceRefresh: boolean): Promise<void> {
  rateStatus.textContent = forceRefresh ? "Refreshing exchange rates…" : "Loading exchange rates…";
  rates = await loadRates({ forceRefresh });
  const when = formatAsOf(rates.asOf);
  rateStatus.textContent = `${sourceLabel(rates.source)} as of ${when}.`;
  updatePrice();
}

function updatePrice(): void {
  const amount = parseAmount(priceInput.value);
  if (amount === null || amount <= 0) {
    priceError.hidden = false;
    priceError.textContent = "Enter a naira price greater than zero.";
    priceResults.replaceChildren();
    return;
  }

  priceError.hidden = true;
  if (!rates) {
    priceResults.replaceChildren();
    return;
  }

  try {
    const quotes = quoteNairaPrice(amount, rates.ratesPerUsd);
    const localSuggestion = suggestLocalPrice(amount, "NGN");
    const nodes: HTMLElement[] = [
      quoteCard({
        title: "Nigeria",
        market: "Your naira list price",
        suggested: formatMoney(localSuggestion, "NGN", 0),
        exact: `Entered price: ${formatMoney(amount, "NGN", amount % 1 === 0 ? 0 : 2)}`,
        copyValue: String(localSuggestion),
      }),
    ];

    for (const quote of quotes) {
      const info = CURRENCIES[quote.currency];
      nodes.push(
        quoteCard({
          title: info.name,
          market: info.market,
          suggested: formatMoney(quote.suggested, quote.currency, info.listDigits),
          exact: `Exact conversion: ${formatMoney(quote.exact, quote.currency, info.exactDigits)}`,
          copyValue: formatCopyAmount(quote.suggested, info.listDigits),
        }),
      );
    }
    priceResults.replaceChildren(...nodes);
  } catch (error) {
    priceError.hidden = false;
    priceError.textContent = error instanceof Error ? error.message : "Could not convert that price.";
    priceResults.replaceChildren();
  }
}

function updateEarnings(): void {
  const currency = currencySelect.value as CurrencyCode;
  const price = parseAmount(required<HTMLInputElement>("#earn-price").value);
  const feePercent = parseAmount(required<HTMLInputElement>("#fee-percent").value);
  const fixedFee = parseAmount(required<HTMLInputElement>("#fixed-fee").value) ?? 0;
  const commission = parseAmount(required<HTMLInputElement>("#commission").value) ?? 0;
  const salesRaw = required<HTMLInputElement>("#sales").value.trim();
  const sales = salesRaw === "" ? null : Number(salesRaw);

  try {
    if (price === null || feePercent === null || sales === null) {
      throw new Error("Enter the price, platform fee, and number of sales.");
    }
    const result = calculateEarnings({
      price,
      feePercent,
      fixedFee,
      commissionPercent: commission,
      sales,
    });
    earningsError.hidden = true;
    earningsResults.replaceChildren(...earningsCards(result, currency, sales));
  } catch (error) {
    earningsError.hidden = false;
    earningsError.textContent =
      error instanceof Error ? error.message : "Check the earnings figures.";
    earningsResults.replaceChildren();
  }
}

function writePosts(): void {
  const input = {
    title: required<HTMLInputElement>("#book-title").value,
    pitch: required<HTMLTextAreaElement>("#book-pitch").value,
    audience: required<HTMLInputElement>("#book-audience").value,
    link: required<HTMLInputElement>("#book-link").value,
  };
  writePostsDraft(input);
  const checked = validateCaptionInput(input);
  if (!checked.ok) {
    postsError.hidden = false;
    postsError.textContent = Object.values(checked.errors)[0] ?? "Check the launch details.";
    return;
  }
  postsError.hidden = true;
  captions = generateCaptions(input);
  renderCaptions();
}

function renderCaptions(): void {
  if (captions.length === 0) {
    postResults.replaceChildren();
    return;
  }

  const visible = captions.filter(
    (caption) => captionLanguage === "both" || caption.language === captionLanguage,
  );

  postResults.replaceChildren(
    ...visible.map((caption) => {
      const card = document.createElement("article");
      card.className = "caption";

      const header = document.createElement("header");
      const heading = document.createElement("h3");
      heading.textContent = caption.platform;
      const meta = document.createElement("p");
      meta.className = "meta";
      meta.textContent = caption.language === "en" ? "English" : "Français";
      const titleWrap = document.createElement("div");
      titleWrap.append(heading, meta);

      const copy = document.createElement("button");
      copy.type = "button";
      copy.className = "copy-button";
      copy.textContent = "Copy";
      copy.addEventListener("click", () => {
        void copyText(caption.text, `${caption.platform} caption copied`);
      });

      header.append(titleWrap, copy);

      const body = document.createElement("pre");
      body.textContent = caption.text;
      card.append(header);

      if (caption.platform === "X" && caption.text.length > 280) {
        const warn = document.createElement("p");
        warn.className = "warn";
        warn.textContent = `${caption.text.length} characters. Shorten this before posting it as one X post.`;
        card.append(warn);
      }

      card.append(body);
      return card;
    }),
  );
}

function renderChecklist(): void {
  const done = new Set(readChecklist().filter((id) => CHECKLIST_ITEM_IDS.includes(id)));
  checklistGroups.replaceChildren(
    ...CHECKLIST.map((group) => {
      const section = document.createElement("section");
      section.className = "card group";
      const heading = document.createElement("h3");
      heading.textContent = group.title;
      section.append(heading);

      for (const item of group.items) {
        const row = document.createElement("div");
        row.className = "check-item";
        const input = document.createElement("input");
        input.type = "checkbox";
        input.id = `check-${item.id}`;
        input.value = item.id;
        input.checked = done.has(item.id);
        const label = document.createElement("label");
        label.htmlFor = input.id;
        label.textContent = item.label;
        row.append(input, label);
        section.append(row);
      }
      return section;
    }),
  );
  updateChecklistProgress(done.size);
}

function updateChecklistProgress(doneCount: number): void {
  const total = CHECKLIST_ITEM_IDS.length;
  checklistProgress.textContent = `${doneCount} of ${total} done`;
  checklistBar.style.width = `${total === 0 ? 0 : (doneCount / total) * 100}%`;
  checklistProgress.setAttribute("aria-live", "polite");
}

function showTool(tool: ToolId, moveFocus: boolean): void {
  document.querySelectorAll<HTMLElement>("[data-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.panel !== tool;
  });
  document.querySelectorAll<HTMLAnchorElement>("[data-tool]").forEach((link) => {
    if (link.dataset.tool === tool) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  if (!moveFocus) return;
  const heading = document.querySelector<HTMLElement>(`#${tool}-title`);
  heading?.focus();
}

function toolFromHash(): ToolId {
  const hash = window.location.hash.replace("#", "");
  return isTool(hash) ? hash : "price";
}

function fillPresets(): void {
  presetSelect.replaceChildren(
    ...PLATFORM_PRESETS.map((preset) => {
      const option = document.createElement("option");
      option.value = preset.id;
      option.textContent = preset.label;
      return option;
    }),
  );
  presetSelect.value = "selar-ngn";
  applyPreset("selar-ngn");
}

function fillCurrencies(): void {
  currencySelect.replaceChildren(
    ...EARNINGS_CURRENCIES.map((code) => {
      const option = document.createElement("option");
      option.value = code;
      option.textContent = `${code} · ${CURRENCIES[code].name}`;
      return option;
    }),
  );
}

function applyPreset(id: string): void {
  const preset = presetById(id);
  required<HTMLInputElement>("#fee-percent").value = String(preset.feePercent);
  required<HTMLInputElement>("#fixed-fee").value = String(preset.fixedFee);
  presetNote.textContent = preset.note;
  if (id === "selar-usd" || id === "gumroad") currencySelect.value = "USD";
  if (id === "selar-ngn") currencySelect.value = "NGN";
}

function restoreDrafts(): void {
  const earnings = readEarningsDraft();
  if (earnings) {
    presetSelect.value = PLATFORM_PRESETS.some((preset) => preset.id === earnings.preset)
      ? earnings.preset
      : "custom";
    required<HTMLInputElement>("#earn-price").value = earnings.price;
    currencySelect.value = EARNINGS_CURRENCIES.includes(earnings.currency as CurrencyCode)
      ? earnings.currency
      : "NGN";
    required<HTMLInputElement>("#fee-percent").value = earnings.feePercent;
    required<HTMLInputElement>("#fixed-fee").value = earnings.fixedFee;
    required<HTMLInputElement>("#commission").value = earnings.commissionPercent;
    required<HTMLInputElement>("#sales").value = earnings.sales;
    presetNote.textContent = presetById(presetSelect.value).note;
  }

  const posts = readPostsDraft();
  if (posts) {
    required<HTMLInputElement>("#book-title").value = posts.title;
    required<HTMLTextAreaElement>("#book-pitch").value = posts.pitch;
    required<HTMLInputElement>("#book-audience").value = posts.audience;
    required<HTMLInputElement>("#book-link").value = posts.link;
  }
}

function persistEarnings(): void {
  writeEarningsDraft({
    preset: presetSelect.value,
    price: required<HTMLInputElement>("#earn-price").value,
    currency: currencySelect.value,
    feePercent: required<HTMLInputElement>("#fee-percent").value,
    fixedFee: required<HTMLInputElement>("#fixed-fee").value,
    commissionPercent: required<HTMLInputElement>("#commission").value,
    sales: required<HTMLInputElement>("#sales").value,
  });
}

function quoteCard(input: {
  title: string;
  market: string;
  suggested: string;
  exact: string;
  copyValue: string;
}): HTMLElement {
  const card = document.createElement("article");
  card.className = "quote";
  const header = document.createElement("header");
  const text = document.createElement("div");
  const title = document.createElement("h3");
  title.textContent = input.title;
  const market = document.createElement("p");
  market.className = "market";
  market.textContent = input.market;
  text.append(title, market);

  const copy = document.createElement("button");
  copy.type = "button";
  copy.className = "copy-button";
  copy.textContent = "Copy";
  copy.addEventListener("click", () => {
    void copyText(input.copyValue, `${input.suggested} copied`);
  });
  header.append(text, copy);

  const suggested = document.createElement("p");
  suggested.className = "suggested";
  suggested.textContent = input.suggested;
  const exact = document.createElement("p");
  exact.className = "exact";
  exact.textContent = input.exact;
  card.append(header, suggested, exact);
  return card;
}

function earningsCards(
  result: EarningsResult,
  currency: CurrencyCode,
  sales: number,
): HTMLElement[] {
  const digits = CURRENCIES[currency].exactDigits;
  const money = (value: number) => formatMoney(value, currency, digits);
  const keepClass = result.netPerSale < 0 ? "result loss" : "result keep";

  return [
    resultCard(keepClass, "You keep per sale", money(result.netPerSale)),
    resultCard("result", "Affiliate earns per sale", money(result.affiliatePerSale)),
    resultCard("result", "Platform fee per sale", money(result.platformFeePerSale)),
    resultCard("result", `You keep from ${sales} sales`, money(result.netTotal)),
    resultCard("result", `Affiliate earns from ${sales} sales`, money(result.affiliateTotal)),
    resultCard("result", "Buyer payments before fees", money(result.grossTotal)),
  ];
}

function resultCard(className: string, label: string, value: string): HTMLElement {
  const card = document.createElement("article");
  card.className = className;
  const title = document.createElement("span");
  title.textContent = label;
  const amount = document.createElement("strong");
  amount.textContent = value;
  card.append(title, amount);
  return card;
}

async function copyText(value: string, message: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(value);
    showToast(message);
  } catch {
    showToast("Copy failed. Select the text and copy it yourself.");
  }
}

function showToast(message: string): void {
  toast.hidden = false;
  toast.textContent = message;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.hidden = true;
  }, 2200);
}

function formatAsOf(value: string): string {
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

function formatCopyAmount(amount: number, digits: number): string {
  return digits === 0 ? String(Math.round(amount)) : amount.toFixed(digits);
}

function presetById(id: string) {
  return PLATFORM_PRESETS.find((preset) => preset.id === id) ?? PLATFORM_PRESETS[0];
}

function isTool(value: string | undefined): value is ToolId {
  return TOOLS.includes(value as ToolId);
}

function required<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing element ${selector}`);
  return element;
}
