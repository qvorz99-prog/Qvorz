import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { GUIDES, getGuide } from "@/lib/guides";
import { breadcrumbJsonLd, faqJsonLd, abs } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

type Props = { params: { slug: string } };

export function generateMetadata({ params }: Props): Metadata {
  const g = getGuide(params.slug);
  if (!g) return {};
  return {
    title: { absolute: g.title },
    description: g.description,
    alternates: { canonical: `/guides/${g.slug}` },
    openGraph: { type: "article", title: g.title, description: g.description, url: `/guides/${g.slug}` },
  };
}

export default async function GuidePage({ params }: Props) {
  const g = getGuide(params.slug);
  if (!g) notFound();

  const products = await prisma.product.findMany({
    where: { active: true },
    orderBy: [{ featured: "desc" }, { createdAt: "asc" }],
    take: 8,
  });
  const related = GUIDES.filter((x) => x.slug !== g.slug && x.kind !== "country").slice(0, 6);

  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: g.h1,
    description: g.description,
    mainEntityOfPage: abs(`/guides/${g.slug}`),
    inLanguage: "en-PK",
    author: { "@type": "Organization", name: "QVORZ" },
    publisher: { "@id": abs("/#org") },
  };

  return (
    <article className="mx-auto max-w-3xl px-5 pt-10 md:px-8">
      <JsonLd
        data={[
          article,
          faqJsonLd(g.faqs),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Guides", path: "/guides" },
            { name: g.h1, path: `/guides/${g.slug}` },
          ]),
        ]}
      />
      <nav aria-label="Breadcrumb" className="text-sm text-clay">
        <Link href="/" className="hover:text-ink">Home</Link> / <Link href="/guides" className="hover:text-ink">Guides</Link>
      </nav>
      <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight md:text-5xl">{g.h1}</h1>

      <p className="mt-6 border-l-4 border-amber bg-bone/60 p-5 text-lg leading-relaxed">
        <strong className="block text-xs font-semibold uppercase tracking-widest text-amber-deep">Quick answer</strong>
        {g.quick}
      </p>

      {g.sections.map((s) => (
        <section key={s.h} className="mt-10">
          <h2 className="text-2xl font-semibold">{s.h}</h2>
          {s.p.map((t, i) => (
            <p key={i} className="mt-3 leading-relaxed text-ink/80">{t}</p>
          ))}
        </section>
      ))}

      <section className="mt-12">
        <h2 className="text-2xl font-semibold">Shop QVORZ hair oils</h2>
        {products.length === 0 ? (
          <p className="mt-3 text-clay">Our oils are coming soon.</p>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3">
            {products.map((p, i) => (
              <ProductCard key={p.id} p={p} index={i} />
            ))}
          </div>
        )}
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-semibold">Frequently asked questions</h2>
        <div className="mt-4 divide-y divide-ink/15 border-y border-ink/20">
          {g.faqs.map((f) => (
            <details key={f.q} className="group py-4">
              <summary className="cursor-pointer list-none font-semibold marker:content-none">{f.q}</summary>
              <p className="mt-2 leading-relaxed text-ink/80">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-semibold">More guides</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {related.map((r) => (
            <li key={r.slug}>
              <Link href={`/guides/${r.slug}`} className="inline-block rounded-full border border-ink/30 px-4 py-1.5 text-sm hover:bg-ink hover:text-paper">
                {r.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <p className="mt-10 text-xs text-clay">
        This guide is general information about hair care and is not medical advice. See a doctor for persistent hair loss or scalp problems.
      </p>
    </article>
  );
}
