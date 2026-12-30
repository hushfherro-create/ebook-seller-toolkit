export type CaptionLanguage = "en" | "fr";
export type CaptionPlatform =
  | "TikTok"
  | "Instagram"
  | "X"
  | "WhatsApp"
  | "Facebook";

export interface CaptionInput {
  title: string;
  pitch: string;
  audience: string;
  link: string;
}

export interface Caption {
  id: string;
  platform: CaptionPlatform;
  language: CaptionLanguage;
  text: string;
}

export interface CaptionValidation {
  ok: boolean;
  errors: Partial<Record<keyof CaptionInput, string>>;
  value?: Required<CaptionInput>;
}

const PLATFORMS: CaptionPlatform[] = [
  "TikTok",
  "Instagram",
  "X",
  "WhatsApp",
  "Facebook",
];

export function validateCaptionInput(input: CaptionInput): CaptionValidation {
  const title = clean(input.title);
  const pitch = clean(input.pitch);
  const audience = clean(input.audience);
  const linkRaw = input.link.trim();
  const errors: CaptionValidation["errors"] = {};

  if (title.length < 2) errors.title = "Enter the book title.";
  if (title.length > 120) errors.title = "Keep the title under 120 characters.";
  if (pitch.length < 8) errors.pitch = "Write a one-line pitch.";
  if (pitch.length > 180) errors.pitch = "Keep the pitch under 180 characters.";
  if (audience.length < 2) errors.audience = "Say who the book is for.";
  if (audience.length > 80) {
    errors.audience = "Keep the audience under 80 characters.";
  }

  let link = "";
  if (linkRaw) {
    const normalized = normalizeStoreLink(linkRaw);
    if (!normalized) {
      errors.link = "Enter a store link that starts with https://";
    } else {
      link = normalized;
    }
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    errors,
    value: { title, pitch, audience, link },
  };
}

export function normalizeStoreLink(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname.includes(".")) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function generateCaptions(input: CaptionInput): Caption[] {
  const checked = validateCaptionInput(input);
  if (!checked.ok || !checked.value) {
    throw new Error("Fix the launch details before generating posts.");
  }

  const details = checked.value;
  const captions: Caption[] = [];
  for (const language of ["en", "fr"] as const) {
    for (const platform of PLATFORMS) {
      captions.push({
        id: `${language}-${platform.toLowerCase()}`,
        platform,
        language,
        text: renderCaption(platform, language, details),
      });
    }
  }
  return captions;
}

function renderCaption(
  platform: CaptionPlatform,
  language: CaptionLanguage,
  details: Required<CaptionInput>,
): string {
  const linkLine = details.link
    ? details.link
    : language === "en"
      ? "Link in bio."
      : "Lien en bio.";

  if (language === "en") {
    switch (platform) {
      case "TikTok":
        return [
          `I wrote ${details.title} for ${details.audience}.`,
          "",
          details.pitch,
          "",
          "If that is you, the book is here:",
          linkLine,
          "",
          "#ebook #africanauthors #bookmarketing",
        ].join("\n");
      case "Instagram":
        return [
          `${details.title} is out.`,
          "",
          details.pitch,
          "",
          `I wrote it for ${details.audience}.`,
          "",
          "Get your copy:",
          linkLine,
          "",
          "Save this post if you want the link later, and send it to one person who needs the book.",
        ].join("\n");
      case "X":
        return [
          `${details.title} is out.`,
          details.pitch,
          `For ${details.audience}.`,
          linkLine,
        ].join("\n");
      case "WhatsApp":
        return [`${details.title}`, details.pitch, linkLine].join("\n");
      case "Facebook":
        return [
          `I have a new ebook: ${details.title}.`,
          "",
          details.pitch,
          "",
          `It is for ${details.audience}. If that sounds like someone you know, please share this post with them.`,
          "",
          `You can get the book here: ${linkLine}`,
        ].join("\n");
    }
  }

  switch (platform) {
    case "TikTok":
      return [
        `J'ai écrit ${details.title} pour ${details.audience}.`,
        "",
        details.pitch,
        "",
        "Si c'est pour vous, le livre est ici :",
        linkLine,
        "",
        "#ebook #auteursafricains #livre",
      ].join("\n");
    case "Instagram":
      return [
        `${details.title} est disponible.`,
        "",
        details.pitch,
        "",
        `Je l'ai écrit pour ${details.audience}.`,
        "",
        "Pour obtenir votre exemplaire :",
        linkLine,
        "",
        "Enregistrez ce post pour retrouver le lien, et envoyez-le à une personne à qui le livre peut servir.",
      ].join("\n");
    case "X":
      return [
        `${details.title} est disponible.`,
        details.pitch,
        `Pour ${details.audience}.`,
        linkLine,
      ].join("\n");
    case "WhatsApp":
      return [`${details.title}`, details.pitch, linkLine].join("\n");
    case "Facebook":
      return [
        `Nouveau livre numérique : ${details.title}.`,
        "",
        details.pitch,
        "",
        `Il s'adresse à ${details.audience}. Si vous pensez à quelqu'un, partagez ce post avec cette personne.`,
        "",
        `Le livre est ici : ${linkLine}`,
      ].join("\n");
  }
}

function clean(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}
