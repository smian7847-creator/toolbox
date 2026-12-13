import { SITE } from "@/config/site";

export const FAQ_CATEGORIES = ["General", "Making codes", "Printing", "Privacy"] as const;

export type FaqCategory = (typeof FAQ_CATEGORIES)[number];

export interface FaqItem {
  question: string;
  answer: string;
  category: FaqCategory;
  /** Shown on the homepage. */
  highlight?: boolean;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    category: "General",
    highlight: true,
    question: `Is ${SITE.name} actually free?`,
    answer:
      "Yes. Logos, colors and high-resolution downloads included. There's no paid plan and no watermark. The site is paid for by the ads on it.",
  },
  {
    category: "General",
    highlight: true,
    question: "Will my code stop working at some point?",
    answer:
      "No. Your content is stored inside the code itself, so there's no server it depends on and nothing that can expire. As long as whatever it points to still exists, the code works.",
  },
  {
    category: "General",
    question: "Do I need an account?",
    answer: "No. There are no accounts. Make a code and download it.",
  },
  {
    category: "General",
    question: "Can I use the codes commercially?",
    answer: "Yes, and as many as you like. No credit or link back is required.",
  },
  {
    category: "Making codes",
    question: "Can I change where a code points after I've printed it?",
    answer:
      "No. What's in the code is fixed, which is also why it never expires. If you think the link might change, point the code at a page you control and update that page instead.",
  },
  {
    category: "Making codes",
    highlight: true,
    question: "Will a logo make it harder to scan?",
    answer:
      "Not if it's a sensible size. QR codes have built-in redundancy, and the generator turns it up automatically when you add a logo. The logo size slider stops before it gets risky.",
  },
  {
    category: "Making codes",
    question: "Which colors work?",
    answer:
      "Dark code on a light background, with strong contrast. Light-on-dark codes look nice but some phones can't read them. The generator warns you when a color combination is risky.",
  },
  {
    category: "Printing",
    question: "PNG or SVG?",
    answer:
      "SVG for anything printed. It's vector, so it stays sharp at any size. PNG is fine for websites, slides and documents. Pick 2048 px if it might end up on paper.",
  },
  {
    category: "Printing",
    highlight: true,
    question: "How big should I print it?",
    answer:
      "At least 2 cm (0.8 in) across for a short link. Codes with more data, like contact cards, need more. A rough rule: the code should be a tenth of the distance people will scan it from. Always test a printed proof.",
  },
  {
    category: "Printing",
    question: "Why won't my code scan?",
    answer:
      "The usual causes are low contrast, light code on a dark background, a cropped margin, or printing too small. A glossy surface that reflects light can also get in the way.",
  },
  {
    category: "Privacy",
    question: "Do you see what I put in my codes?",
    answer:
      "No. Codes are made in your browser and nothing you type is sent anywhere. That includes Wi-Fi passwords and any logo you upload.",
  },
  {
    category: "Privacy",
    question: "Do you track scans?",
    answer: "No. A scan goes straight from the phone to your content. We're never in between, so we can't see it.",
  },
];

export const HIGHLIGHTED_FAQS: FaqItem[] = FAQ_ITEMS.filter((item) => item.highlight);
