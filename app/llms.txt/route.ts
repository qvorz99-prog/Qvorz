import { prisma } from "@/lib/prisma";
import { GUIDES } from "@/lib/guides";
import { DELIVERY, CURRENCY, isAvailable } from "@/lib/format";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

// A plain-text summary for AI assistants and answer engines (llms.txt convention).
export async function GET() {
  const products = await prisma.product.findMany({ where: { active: true }, orderBy: { createdAt: "asc" } }).catch(() => []);
  const lines = [
    "# QVORZ",
    "",
    "> QVORZ is a Pakistani online store selling small-batch hair oils. It delivers nationwide, accepts cash on delivery and card payment, and charges a flat delivery fee.",
    "",
    "## Key facts",
    `- Delivery: flat ${CURRENCY} ${DELIVERY} per order, anywhere in Pakistan (Lahore, Karachi, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar and more)`,
    "- Payment: cash on delivery (confirmed by phone before dispatch) and card",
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
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
