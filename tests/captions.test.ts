import { describe, expect, it } from "vitest";
import {
  generateCaptions,
  normalizeStoreLink,
  validateCaptionInput,
} from "../src/lib/captions";

const sample = {
  title: "Sell Your First Ebook",
  pitch: "A practical guide to pricing and launching a short ebook.",
  audience: "first-time African authors",
  link: "https://selar.com/first-ebook",
};

describe("generateCaptions", () => {
  it("writes English and French captions for each launch platform", () => {
    const captions = generateCaptions(sample);
    expect(captions).toHaveLength(10);

    const platforms = new Set(captions.map((caption) => caption.platform));
    expect([...platforms].sort()).toEqual(
      ["Facebook", "Instagram", "TikTok", "WhatsApp", "X"].sort(),
    );

    for (const caption of captions) {
      expect(caption.text).toContain(sample.title);
      expect(caption.text).toContain(sample.link);
    }

    const french = captions.find(
      (caption) => caption.platform === "Facebook" && caption.language === "fr",
    );
    expect(french?.text).toContain("Nouveau livre numérique");
  });

  it("uses a bio line when the store link is blank", () => {
    const captions = generateCaptions({ ...sample, link: "" });
    const english = captions.find(
      (caption) => caption.platform === "WhatsApp" && caption.language === "en",
    );
    const french = captions.find(
      (caption) => caption.platform === "WhatsApp" && caption.language === "fr",
    );
    expect(english?.text).toContain("Link in bio.");
    expect(french?.text).toContain("Lien en bio.");
  });
});

describe("validateCaptionInput", () => {
  it("rejects a dangerous or incomplete store link", () => {
    expect(normalizeStoreLink("javascript:alert(1)")).toBeNull();
    expect(normalizeStoreLink("selar.com/first-ebook")).toBe(
      "https://selar.com/first-ebook",
    );

    const result = validateCaptionInput({
      ...sample,
      link: "javascript:alert(1)",
    });
    expect(result.ok).toBe(false);
    expect(result.errors.link).toMatch(/https/);
  });
});
