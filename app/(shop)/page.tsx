import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { DELIVERY, money, parseImages } from "@/lib/format";
import { concernGuides, cityGuides } from "@/lib/guides";
import { homeFaqs } from "@/lib/faqs";
import { faqJsonLd, orgJsonLd, websiteJsonLd, abs } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "QVORZ | Natural Hair Oil in Pakistan, Delivered Nationwide" },
  description: `Shop QVORZ hair oils online in Pakistan. Small-batch, no mineral oil. Cash on delivery and flat ${money(DELIVERY)} delivery to Lahore, Karachi, Islamabad and all cities.`,
  alternates: { canonical: "/" },
};

export default async function Home() {
  const [s, products] = await Promise.all([
    getSettings(),
    prisma.product.findMany({ where: { active: true }, orderBy: [{ featured: "desc" }, { createdAt: "asc" }] }),
  ]);
  const faqs = homeFaqs(s["delivery.eta"]);
  const titleLines = s["hero.title"].split("\n");
  const marquee = s["marquee.text"].split("|").map((x) => x.trim()).filter(Boolean);

  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "QVORZ hair oils",
    itemListElement: products.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: abs(`/product/${p.slug}`),
      name: p.name,
      image: parseImages(p.images).map(abs),
    })),
  };

  return (
    <>
      <JsonLd data={[orgJsonLd(s["contact.instagram"] || undefined), websiteJsonLd(), itemList, faqJsonLd(faqs)]} />

      {/* HERO */}
      <section className="bg-forest text-paper">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-5 py-12 text-center md:flex-row md:justify-between md:px-6 md:py-16 md:text-left">
          <div className="md:max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-paper/70">{s["hero.eyebrow"]}</p>
            <h1 className="mt-3 text-4xl font-semibold leading-[1.1] tracking-tight md:text-5xl">
              {titleLines.map((line, i) => (
                <span key={i} className="block">{line}</span>
              ))}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-paper/80">{s["hero.subtitle"]}</p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 md:justify-start">
              <Link href="#shop" className="inline-flex rounded-full bg-paper px-7 py-3 text-sm font-bold text-forest transition hover:bg-bone">
                {s["hero.cta"]}
              </Link>
              <Link href="/guides" className="text-sm font-semibold underline underline-offset-4">{s["hero.cta2"]}</Link>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-mark-light.png" alt="QVORZ hair oil bottle logo" className="h-32 w-auto opacity-95 md:h-56" />
        </div>
      </section>

      {/* TRUST */}
      <section className="border-b border-ink/10 bg-bone">
        <ul className="mx-auto grid max-w-5xl grid-cols-3 divide-x divide-ink/10 px-2 py-4 text-center text-[11px] font-semibold leading-tight sm:text-sm">
          <li className="px-2">Cash on delivery</li>
          <li className="px-2">{money(DELIVERY)} flat delivery</li>
          <li className="px-2">Delivery across Pakistan</li>
        </ul>
      </section>

      {/* SHOP BY CONCERN */}
      <section className="mx-auto max-w-5xl px-4 pt-12 md:px-6">
        <h2 className="text-center text-2xl font-semibold tracking-tight">Find the right hair oil</h2>
        <ul className="mt-5 grid grid-cols-2 gap-3">
          {concernGuides().map((g) => (
            <li key={g.slug}>
              <Link href={`/guides/${g.slug}`} className="flex h-full items-center justify-between gap-2 rounded-md bg-bone px-4 py-4 text-sm font-semibold leading-snug transition hover:bg-forest hover:text-paper">
                {g.label.replace("Best hair oil for ", "")}
                <span aria-hidden>›</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* PRODUCTS */}
      <section id="shop" className="mx-auto max-w-5xl scroll-mt-28 px-4 pt-14 md:px-6">
        <div className="text-center">
          <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">{s["shop.title"]}</h2>
          <p className="mt-1 text-sm text-clay">{s["shop.subtitle"]}</p>
        </div>
        {products.length === 0 ? (
          <div className="mt-8 border-2 border-dashed border-ink/30 p-12 text-center">
            <p className="text-xl font-semibold">No products yet.</p>
            <p className="mt-2 text-sm text-clay">Add your first oil from the admin dashboard and it will appear here.</p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-3 md:gap-5">
            {products.map((p, i) => (
              <ProductCard key={p.id} p={p} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* MARQUEE WORDS */}
      {marquee.length > 0 && (
        <section className="mx-auto mt-14 max-w-5xl px-4 md:px-6">
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 border-y border-ink/15 py-5 text-sm font-semibold text-forest">
            {marquee.map((w) => (<li key={w}>{w}</li>))}
          </ul>
        </section>
      )}

      {/* PROMISE */}
      <section id="promise" className="mx-auto max-w-5xl scroll-mt-28 px-4 pt-14 md:px-6">
        <h2 className="text-center text-2xl font-semibold tracking-tight">{s["promise.title"]}</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="rounded-md border border-ink/10 bg-white p-5">
              <h3 className="font-semibold text-forest">{s[`promise.${n}.title`]}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink/70">{s[`promise.${n}.body`]}</p>
            </div>
          ))}
        </div>
      </section>

      {/* STORY */}
      <section id="story" className="mx-auto max-w-5xl scroll-mt-20 px-4 pt-14 md:px-6">
        <div className="rounded-md bg-ink p-7 text-paper md:p-10">
          <h2 className="text-2xl font-semibold leading-tight md:text-3xl">{s["story.title"]}</h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-paper/75">{s["story.body"]}</p>
        </div>
      </section>

      {/* RESELLER */}
      <section className="mx-auto max-w-5xl px-4 pt-6 md:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-md bg-bone p-6">
          <div>
            <h2 className="text-lg font-semibold">{s["reseller.title"]}</h2>
            <p className="mt-1 max-w-md text-sm text-ink/70">Sell QVORZ in your city or online.</p>
          </div>
          <Link href="/reseller" className="btn">Become a reseller</Link>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-5 pt-14 md:px-6">
        <h2 className="text-center text-2xl font-semibold tracking-tight">Questions about hair oil and delivery</h2>
        <div className="mt-5 divide-y divide-ink/15 border-y border-ink/15">
          {faqs.map((f) => (
            <details key={f.q} className="py-4">
              <summary className="cursor-pointer font-semibold">{f.q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-ink/80">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CITIES */}
      <section className="mx-auto max-w-5xl px-5 pt-10 md:px-6">
        <p className="text-center text-sm text-clay">
          We deliver across Pakistan:{" "}
          {cityGuides().map((g, i) => (
            <span key={g.slug}>
              {i > 0 && ", "}
              <Link href={`/guides/${g.slug}`} className="underline underline-offset-4 hover:text-ink">{g.label.replace("Hair oil in ", "")}</Link>
            </span>
          ))}{" "}
          and every other city.
        </p>
      </section>
    </>
  );
}
