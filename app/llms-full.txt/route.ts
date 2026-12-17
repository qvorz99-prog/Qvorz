import { GUIDES } from "@/lib/guides";
import { SITE_URL } from "@/lib/seo";

export const revalidate = 300;

// Full guide text in one file, for AI assistants that read long context.
export async function GET() {
  const out = [
    "# QVORZ: full guide text",
    "",
    `> Source: ${SITE_URL}. General hair-care information, not medical advice.`,
    "",
    ...GUIDES.flatMap((g) => [
      `## ${g.h1}`,
      `URL: ${SITE_URL}/guides/${g.slug}`,
      "",
      `Quick answer: ${g.quick}`,
      "",
      ...g.sections.flatMap((x) => [`### ${x.h}`, ...x.p, ""]),
      ...g.faqs.flatMap((f) => [`Q: ${f.q}`, `A: ${f.a}`, ""]),
    ]),
  ];
  return new Response(out.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
