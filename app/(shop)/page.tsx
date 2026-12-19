import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { DELIVERY, money, parseImages } from "@/lib/format";
import { cityGuides } from "@/lib/guides";
import { homeFaqs } from "@/lib/faqs";
import { faqJsonLd, orgJsonLd, websiteJsonLd, abs } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";

export const revalidate = 60; // cached for 60 s, refreshed when you save in admin

export const metadata: Metadata = {
  title: { absolute: "Hair Oil in Pakistan | Hair Fall, Shiny and Silky Hair Oil | QVORZ" },
  description: `Shop hair oil in Pakistan for hair fall, shine and smooth, silky hair. QVORZ small-batch oils, no mineral oil, cash on delivery, JazzCash and Easypaisa, flat ${money(DELIVERY)} delivery to Lahore, Karachi, Islamabad and all cities.`,
  alternates: { canonical: "/" },
};

export default async function Home() {
  const [s, products] = await Promise.all([
    getSettings(),
    prisma.product.findMany({ where: { active: true }, orderBy: [{ featured: "desc" }, { createdAt: "asc" }], include: { _count: { select: { variants: true } } } }),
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
      <section className="overflow-hidden bg-[#12281C] text-white dark:border-b dark:border-white/15">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-5 py-12 text-center md:flex-row md:justify-between md:px-6 md:py-16 md:text-left">
          <div className="md:max-w-xl">
            <p className="animate-rise text-xs font-semibold uppercase tracking-[0.2em] text-white/70">{s["hero.eyebrow"]}</p>
            <h1 className="mt-3 animate-rise text-4xl font-semibold leading-[1.1] md:text-5xl" style={{ animationDelay: "120ms" }}>
              {titleLines.map((line, i) => (
                <span key={i} className="block">{line}</span>
              ))}
            </h1>
            <p className="mt-4 animate-rise text-base leading-relaxed text-white/80" style={{ animationDelay: "260ms" }}>{s["hero.subtitle"]}</p>
            <div className="mt-6 flex animate-rise flex-wrap items-center justify-center gap-4 md:justify-start" style={{ animationDelay: "400ms" }}>
              <Link href="#shop" className="inline-flex bg-white px-7 py-3 text-sm font-medium tracking-[0.1em] text-black transition hover:-translate-y-0.5 hover:bg-white/85 active:scale-[.98]">
                {s["hero.cta"]}
              </Link>
              <Link href="/guides" className="text-sm font-semibold underline underline-offset-4 transition hover:opacity-70">{s["hero.cta2"]}</Link>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-mark-light.png" alt="QVORZ hair oil bottle logo" className="h-32 w-auto animate-float md:h-56" />
        </div>
      </section>

      {/* TRUST */}
      <section className="border-b border-ink/10 bg-bone">
        <ul className="mx-auto grid max-w-5xl grid-cols-3 divide-x divide-ink/10 px-2 py-4 text-center text-[11px] font-semibold leading-tight sm:text-sm">
          <li className="px-2">Cash on delivery</li>
          <li className="px-2">{money(DELIVERY)} flat delivery</li>
          <li className="px-2">JazzCash &middot; Easypaisa</li>
        </ul>
      </section>

      {/* PRODUCTS: the H2 is the main search topic */}
      <section id="shop" className="mx-auto max-w-5xl scroll-mt-28 px-4 pt-14 md:px-6">
        <Reveal className="text-center">
          <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">{s["shop.title"]}</h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-clay">{s["shop.subtitle"]}</p>
          <p className="mt-2 text-sm">
            <Link href="/guides/best-hair-oil-for-hair-fall" className="underline underline-offset-4 transition hover:opacity-70">Read the hair fall guide</Link>
          </p>
        </Reveal>
        {products.length === 0 ? (
          <div className="mt-8 border-2 border-dashed border-ink/30 p-12 text-center">
            <p className="text-xl font-semibold">No products yet.</p>
            <p className="mt-2 text-sm text-clay">Add your first oil from the admin dashboard and it will appear here.</p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-5">
            {products.map((p, i) => (
              <Reveal key={p.id} delay={(i % 2) * 90}>
                <ProductCard p={p} index={i} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* MOVING WORDS */}
      {marquee.length > 0 && (
        <section className="group mt-14 overflow-hidden border-y border-ink/15 py-5" aria-label={marquee.join(", ")}>
          <div className="flex w-max animate-marquee text-sm font-semibold uppercase tracking-[0.18em] group-hover:[animation-play-state:paused]" aria-hidden>
            {[0, 1, 2, 3].map((n) => (
              <div key={n} className="flex shrink-0">
                {marquee.map((w) => (
                  <span key={`${n}-${w}`} className="px-8">{w}</span>
                ))}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* PROMISE */}
      <section id="promise" className="mx-auto max-w-5xl scroll-mt-28 px-4 pt-14 md:px-6">
        <h2 className="text-center text-2xl font-semibold tracking-tight">{s["promise.title"]}</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <Reveal key={n} delay={n * 110}>
              <div className="h-full rounded-md border border-ink/10 bg-card p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                <h3 className="font-semibold">{s[`promise.${n}.title`]}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink/70">{s[`promise.${n}.body`]}</p>
              </div>
            </Reveal>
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
      <Reveal className="mx-auto max-w-3xl px-5 pt-14 md:px-6">
        <h2 className="text-center text-2xl font-semibold tracking-tight">Hair oil questions: shine, silky hair, rosemary, dandruff and delivery</h2>
        <div className="mt-5 divide-y divide-ink/15 border-y border-ink/15">
          {faqs.map((f) => (
            <details key={f.q} className="py-4">
              <summary className="cursor-pointer font-semibold">{f.q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-ink/80">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-4 text-center text-sm"><Link href="/faq" className="underline underline-offset-4">See all questions and answers</Link></p>
      </Reveal>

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
