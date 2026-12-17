import { prisma } from "./prisma";

export type SettingDef = {
  key: string;
  label: string;
  group: string;
  value: string;
  long?: boolean;
};

export const SETTING_DEFS: SettingDef[] = [
  // Top bar
  { key: "announce.text", group: "Top bar", label: "Scrolling announcement (separate items with |)", value: "Flat Rs 200 delivery across Pakistan|Cash on delivery available|Poured in small batches, shipped fresh" },

  // Hero
  { key: "hero.eyebrow", group: "Homepage hero", label: "Small line above heading", value: "Hair oil in Pakistan" },
  { key: "hero.title", group: "Homepage hero", label: "Main heading (new line = line break)", value: "Best Hair Oil in Pakistan by QVORZ", long: true },
  { key: "hero.subtitle", group: "Homepage hero", label: "Sub text", value: "Natural hair oils with no mineral oil. Cash on delivery and flat delivery to Lahore, Karachi, Islamabad and every other city in Pakistan.", long: true },
  { key: "hero.cta", group: "Homepage hero", label: "Primary button", value: "Shop the oils" },
  { key: "hero.cta2", group: "Homepage hero", label: "Secondary link", value: "Hair oil guides" },

  // Marquee
  { key: "marquee.text", group: "Scrolling strip", label: "Strip words (separate with |)", value: "Cold infused|Small batch|No mineral oil|Scalp first|Made to be massaged in" },

  // Shop
  { key: "shop.eyebrow", group: "Products section", label: "Small line", value: "The shelf" },
  { key: "shop.title", group: "Products section", label: "Heading", value: "Best Hair Oil for Hair Fall in Pakistan" },
  { key: "shop.subtitle", group: "Products section", label: "Sub text", value: "Hair fall is one of the most common hair worries. Oil cannot treat medical hair loss, but a nourishing oil massaged into the scalp keeps hair supple and helps reduce breakage.", long: true },

  // Promise
  { key: "promise.title", group: "Promise section", label: "Heading", value: "What goes in the bottle" },
  { key: "promise.1.title", group: "Promise section", label: "Point 1 title", value: "Cold infused" },
  { key: "promise.1.body", group: "Promise section", label: "Point 1 text", value: "Herbs steep in oil for weeks and are never boiled, so the good stuff stays intact.", long: true },
  { key: "promise.2.title", group: "Promise section", label: "Point 2 title", value: "No shortcuts" },
  { key: "promise.2.body", group: "Promise section", label: "Point 2 text", value: "No mineral oil, no synthetic fragrance, no colour. If it isn't needed, it isn't in there.", long: true },
  { key: "promise.3.title", group: "Promise section", label: "Point 3 title", value: "Small batches" },
  { key: "promise.3.body", group: "Promise section", label: "Point 3 text", value: "We pour in limited runs, so the bottle that reaches you is always fresh.", long: true },

  // Story
  { key: "story.title", group: "Story section", label: "Heading", value: "Made for the ritual, not the shelf." },
  { key: "story.body", group: "Story section", label: "Text", value: "A good hair oil is a habit before it is a product. Warm a little between your palms, work it into the scalp, leave it overnight. QVORZ is built around that quiet routine: simple ingredients, honest quantities, and a bottle you will actually want to reach for.", long: true },

  // Buttons
  { key: "buy.label", group: "Buttons", label: "Buy now button", value: "Buy now" },
  { key: "cart.label", group: "Buttons", label: "Add to cart button", value: "Add to cart" },
  { key: "checkout.note", group: "Checkout", label: "Note under the order summary", value: "Cash on delivery orders are confirmed by phone before dispatch.", long: true },

  // Pages
  { key: "about.title", group: "About page", label: "Heading", value: "About QVORZ" },
  { key: "about.body", group: "About page", label: "Text (blank line = new paragraph)", value: "QVORZ makes hair oils for everyday use in Pakistan. We keep the range small and the ingredient lists short.\n\nOrders are delivered across Pakistan and cash on delivery is available. If you have a question about an oil, send us a message from the Contact page.", long: true },
  { key: "contact.title", group: "Contact page", label: "Heading", value: "Contact us" },
  { key: "contact.body", group: "Contact page", label: "Text", value: "Questions about an order or a product? Send us a message and we will reply.", long: true },
  { key: "contact.address", group: "Contact page", label: "Address / hours (leave empty to hide)", value: "", long: true },
  { key: "reseller.title", group: "Reseller page", label: "Heading", value: "Become a QVORZ reseller" },
  { key: "reseller.body", group: "Reseller page", label: "Text", value: "Want to sell QVORZ in your city or online? Leave your details and we will get back to you with wholesale prices and terms.", long: true },

  // Payments
  { key: "pay.jazzcash.number", group: "Payments (JazzCash / Easypaisa)", label: "JazzCash number (leave empty to hide JazzCash)", value: "" },
  { key: "pay.jazzcash.name", group: "Payments (JazzCash / Easypaisa)", label: "JazzCash account name", value: "" },
  { key: "pay.easypaisa.number", group: "Payments (JazzCash / Easypaisa)", label: "Easypaisa number (leave empty to hide Easypaisa)", value: "" },
  { key: "pay.easypaisa.name", group: "Payments (JazzCash / Easypaisa)", label: "Easypaisa account name", value: "" },
  { key: "pay.note", group: "Payments (JazzCash / Easypaisa)", label: "Note shown under the number", value: "Send the exact total, then upload a screenshot of the receipt. We confirm your order after we verify the payment.", long: true },

  // Delivery
  { key: "delivery.eta", group: "Delivery", label: "Delivery time shown to customers", value: "3 to 5 working days" },
  { key: "whatsapp.message", group: "Delivery", label: "Pre-filled message when a customer taps the WhatsApp button", value: "Assalam o Alaikum, I have a question about QVORZ hair oil.", long: true },

  // Courier slip
  { key: "slip.from", group: "Courier slip (printed)", label: "Sender details printed on the slip (name, address, phone)", value: "QVORZ\nPakistan", long: true },
  { key: "slip.note", group: "Courier slip (printed)", label: "Line at the bottom of the slip", value: "Handle with care. Thank you for ordering from QVORZ." },

  // Ads and tracking
  { key: "track.meta", group: "Ads & tracking", label: "Meta (Facebook + Instagram) Pixel ID, digits only. Empty = off", value: "" },
  { key: "track.tiktok", group: "Ads & tracking", label: "TikTok Pixel ID. Empty = off", value: "" },
  { key: "track.ga4", group: "Ads & tracking", label: "Google Analytics 4 ID, like G-XXXXXXXXXX. Empty = off", value: "" },
  { key: "track.gads", group: "Ads & tracking", label: "Google Ads ID, like AW-123456789. Empty = off", value: "" },
  { key: "track.gads.label", group: "Ads & tracking", label: "Google Ads purchase conversion label (the part after the slash in AW-123456789/abcDEF)", value: "" },

  // Footer
  { key: "footer.blurb", group: "Footer & contact", label: "Footer line", value: "Hair oil for people who take their roots seriously.", long: true },
  { key: "contact.email", group: "Footer & contact", label: "Contact email (leave empty to hide)", value: "" },
  { key: "contact.phone", group: "Footer & contact", label: "Contact phone (leave empty to hide)", value: "" },
  { key: "contact.whatsapp", group: "Footer & contact", label: "WhatsApp number with country code, digits only, e.g. 923001234567 (empty = no floating button)", value: "" },
  { key: "contact.instagram", group: "Footer & contact", label: "Instagram link (leave empty to hide)", value: "" },
];

export const DEFAULTS: Record<string, string> = Object.fromEntries(
  SETTING_DEFS.map((d) => [d.key, d.value])
);

export async function getSettings(): Promise<Record<string, string>> {
  const rows = await prisma.setting.findMany();
  const map: Record<string, string> = { ...DEFAULTS };
  for (const r of rows) {
    if (r.key in map && r.value.trim() !== "") map[r.key] = r.value;
  }
  return map;
}
