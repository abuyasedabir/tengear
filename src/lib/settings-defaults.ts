export type StoreSettings = {
  store: {
    tagline: string;
    phone: string;
    whatsapp: string;
    email: string;
    address: string;
    facebook: string;
    instagram: string;
    tiktok: string;
    youtube: string;
  };
  announcement: { active: boolean; text: string };
  hero: { eyebrow: string; headline: string; subhead: string; ctaPrimary: string; ctaSecondary: string };
  about: { heading: string; body: string };
  policies: { shipping: string; returns: string; privacy: string; terms: string };
  pricing: { customBase: number; sidePrint: number; extraLayer: number; uploadFee: number };
  shipping: { kushtia: number; dhaka: number; outside: number; freeAbove: number; eta: string };
  payments: {
    cod: { enabled: boolean };
    bkash: { enabled: boolean; number: string; accountType: string };
    nagad: { enabled: boolean; number: string; accountType: string };
  };
  /** Bulk orders: the smallest order that counts, and the discount at each quantity. */
  bulk: { minQty: number; tiers: { min: number; off: number }[] };
};

export const DEFAULT_SETTINGS: StoreSettings = {
  store: {
    tagline: "Because you're the main character.",
    phone: "",
    whatsapp: "",
    email: "",
    address: "Kushtia, Bangladesh",
    facebook: "",
    instagram: "",
    tiktok: "",
    youtube: "",
  },
  announcement: { active: true, text: "Cash on Delivery across all 64 districts" },
  hero: {
    eyebrow: "Custom-made in Kushtia, Bangladesh",
    headline: "Wear your own idea.",
    subhead:
      "Design a T-shirt in minutes and watch it come to life as you build it. Or shop original TenGear graphics, ready to wear.",
    ctaPrimary: "Design your own",
    ctaSecondary: "Shop the collection",
  },
  about: {
    heading: "A T-shirt should say something. Preferably yours.",
    body: "TenGear is a custom T-shirt and clothing brand from Kushtia, Bangladesh.\n\nThe idea is simple: the shirt you wear most should be the one that means the most to you. So we built a studio where anyone can turn a name, a joke, a logo or a memory into a shirt, with no design experience needed.\n\nAlongside it we make our own line of original graphics, drawn from the rivers, roads and everyday humour of home. Every order is printed for the person who ordered it.",
  },
  policies: {
    shipping:
      "We deliver to all 64 districts of Bangladesh. Custom shirts are printed to order, so please allow time for production before dispatch. Delivery charges are shown at checkout and depend on your district. Once your order ships, you can follow it on the Track Order page.",
    returns:
      "If your shirt arrives damaged, misprinted or in the wrong size, contact us within 3 days of delivery with your order number and a photo and we will replace it. Because custom shirts are made for one person, we can't accept returns for a change of mind on customized items. Ready-made items can be exchanged within 3 days if unworn and unwashed.",
    privacy:
      "We collect your name, phone number, email and delivery address only to fulfil your order and contact you about it. Artwork you upload is used only to print your order. We don't sell your information to anyone.",
    terms:
      "By placing an order you confirm you have the right to use any text, images or logos you upload. We may refuse to print artwork that infringes someone's rights or that is hateful or illegal. Colours on screen may differ slightly from the printed shirt.",
  },
  pricing: { customBase: 590, sidePrint: 120, extraLayer: 30, uploadFee: 40 },
  shipping: {
    kushtia: 60,
    dhaka: 90,
    outside: 130,
    freeAbove: 0,
    eta: "Custom orders are usually dispatched within 3–5 working days.",
  },
  payments: {
    cod: { enabled: true },
    bkash: { enabled: true, number: "", accountType: "Personal" },
    nagad: { enabled: true, number: "", accountType: "Personal" },
  },
  bulk: {
    minQty: 20,
    tiers: [
      { min: 20, off: 10 },
      { min: 50, off: 15 },
      { min: 100, off: 20 },
    ],
  },
};

export function mergeSettings(saved: Partial<StoreSettings> | null | undefined): StoreSettings {
  const out = structuredClone(DEFAULT_SETTINGS) as Record<string, unknown>;
  for (const [section, value] of Object.entries(saved ?? {})) {
    const base = out[section];
    out[section] =
      base && typeof base === "object" && value && typeof value === "object"
        ? { ...(base as object), ...(value as object) }
        : value;
  }
  return out as StoreSettings;
}
