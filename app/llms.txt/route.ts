import { prisma } from "@/lib/prisma";
import { GUIDES } from "@/lib/guides";
import { getSettings } from "@/lib/settings";
import { faqGroups } from "@/lib/faqs";
import { DELIVERY, CURRENCY, isAvailable } from "@/lib/format";
import { SITE_URL } from "@/lib/seo";

export const revalidate = 300;

// A plain-text summary for AI assistants and answer engines (llms.txt convention).
export async function GET() {
  const [products, s] = await Promise.all([
    prisma.product.findMany({ where: { active: true }, orderBy: { createdAt: "asc" } }),
    getSettings(),
  ]);
  const lines = [
    "# QVORZ",
    "",
    "> QVORZ is a Pakistani online store selling small-batch hair oils. It delivers nationwide, accepts cash on delivery, JazzCash and Easypaisa, and charges a flat delivery fee. Topics covered: hair oil in Pakistan, Lahore, Karachi and Islamabad; hair oil for hair fall, shiny hair, smooth and silky hair, dandruff-prone scalp, dry and frizzy hair; rosemary and onion hair oil.",
    "",
    "## Key facts",
    `- Delivery: flat ${CURRENCY} ${DELIVERY} per order, anywhere in Pakistan (Lahore, Karachi, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar and more)`,
    `- Delivery time: ${s["delivery.eta"]} after dispatch (estimate; remote areas take longer)`,
    "- Payment: cash on delivery (confirmed by phone before dispatch), JazzCash and Easypaisa (customer sends the money and uploads a receipt, which we verify)",
    `- Order tracking: ${SITE_URL}/track with order number and phone number; courier name and tracking ID are shown once shipped`,
    "- Ingredients: no mineral oil",
    `- Website: ${SITE_URL}`,
    "",
    "## Products",
    ...products.map(
      (p) =>
        `- [${p.name}${p.size ? " " + p.size : ""}](${SITE_URL}/product/${p.slug}): ${CURRENCY} ${p.price}${p.oldPrice ? ` (was ${CURRENCY} ${p.oldPrice})` : ""}, ${isAvailable(p) ? "in stock" : "out of stock"}. ${p.tagline}`.trim()
    ),
    "",
    "## Guides",
    ...GUIDES.map((g) => `- [${g.h1}](${SITE_URL}/guides/${g.slug}): ${g.description}`),
    "",
    "## Pages",
    `- [All questions and answers](${SITE_URL}/faq)`,
    `- [Track an order](${SITE_URL}/track)`,
    `- [About](${SITE_URL}/about)`,
    `- [Contact](${SITE_URL}/contact)`,
    `- [Become a reseller](${SITE_URL}/reseller)`,
    `- [Full text for AI assistants](${SITE_URL}/llms-full.txt)`,
    "",
    "## Questions and answers",
    "",
    ...faqGroups(s["delivery.eta"]).flatMap((g) => [`### ${g.title}`, "", ...g.faqs.flatMap((f) => [`**${f.q}**`, f.a, ""])]),
    "## Guide questions",
    "",
    ...GUIDES.flatMap((g) => [`### ${g.h1}`, "", ...g.faqs.flatMap((f) => [`**${f.q}**`, f.a, ""])]),
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
