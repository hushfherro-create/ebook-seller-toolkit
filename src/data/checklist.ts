export interface ChecklistItem {
  id: string;
  label: string;
}

export interface ChecklistGroup {
  id: string;
  title: string;
  items: ChecklistItem[];
}

export const CHECKLIST: ChecklistGroup[] = [
  {
    id: "prepare",
    title: "Prepare the book",
    items: [
      {
        id: "export-file",
        label: "Export a clean PDF, and an EPUB if your store accepts one.",
      },
      {
        id: "title",
        label: "Write a title a stranger understands in five seconds.",
      },
      {
        id: "promise",
        label: "Write one sentence: who the book helps, and what changes for them.",
      },
      {
        id: "cover",
        label: "Make a cover that still reads as a small phone thumbnail.",
      },
      {
        id: "sample",
        label: "Prepare a short sample or table of contents buyers can judge.",
      },
    ],
  },
  {
    id: "store",
    title: "Set up the store",
    items: [
      {
        id: "choose-store",
        label:
          "List the book on a store you can actually get paid from, such as Selar, Payhip, or Gumroad.",
      },
      {
        id: "test-buy",
        label: "Preview the product page and confirm the file downloads.",
      },
      {
        id: "description",
        label: "Add a short description, three benefits, and who the book is not for.",
      },
      {
        id: "payout",
        label: "Connect payout details and confirm the account name matches.",
      },
      {
        id: "support",
        label: "Add a way for buyers to reach you if the download fails.",
      },
    ],
  },
  {
    id: "pricing",
    title: "Price it for real buyers",
    items: [
      {
        id: "naira-price",
        label: "Set a naira price local buyers can pay without converting in their head.",
      },
      {
        id: "other-currencies",
        label:
          "Check the same price in cedis, shillings, rand, CFA francs, dollars, pounds, Canadian dollars, and euros.",
      },
      {
        id: "who-pays-fee",
        label: "Decide whether you or the buyer pays the platform fee.",
      },
      {
        id: "net-per-sale",
        label: "Write down what you keep from one sale after fees.",
      },
      {
        id: "affiliate-rate",
        label: "If friends will promote the book, set the affiliate commission before you share links.",
      },
    ],
  },
  {
    id: "content",
    title: "Prepare the launch posts",
    items: [
      {
        id: "five-posts",
        label: "Prepare posts for WhatsApp status, Instagram, TikTok, X, and Facebook.",
      },
      {
        id: "french-posts",
        label: "If you sell to francophone readers, prepare the French versions too.",
      },
      {
        id: "profile-links",
        label: "Put the store link on the profiles you actually use.",
      },
      {
        id: "first-buyers",
        label: "Ask five people to buy on day one and tell you if the download worked.",
      },
      {
        id: "week-plan",
        label: "Plan seven days of posts. One announcement is easy to miss.",
      },
    ],
  },
  {
    id: "launch-day",
    title: "Launch day",
    items: [
      {
        id: "morning-post",
        label: "Post in the morning, then post again in the evening.",
      },
      {
        id: "reply",
        label: "Reply to questions and messages the same day.",
      },
      {
        id: "broadcast",
        label: "Send the link to your email list, broadcast list, or close contacts.",
      },
      {
        id: "communities",
        label: "Share the book where your readers already gather, and follow each group's rules.",
      },
      {
        id: "thank-buyers",
        label: "Thank buyers without sharing anyone's private details.",
      },
    ],
  },
  {
    id: "after",
    title: "After the launch",
    items: [
      {
        id: "confirm-delivery",
        label: "Confirm every buyer can open the file.",
      },
      {
        id: "testimonials",
        label: "Ask early readers for a short, honest comment you can quote.",
      },
      {
        id: "what-worked",
        label: "Note which post or conversation brought sales.",
      },
      {
        id: "adjust-price",
        label: "Adjust the price only after you know what buyers actually paid.",
      },
      {
        id: "next-offer",
        label: "Decide the next step: a second book, a bundle, or a short follow-up.",
      },
    ],
  },
];

export const CHECKLIST_ITEM_IDS = CHECKLIST.flatMap((group) =>
  group.items.map((item) => item.id),
);
