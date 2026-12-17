import Link from "next/link";
import type { Metadata } from "next";
import { getSettings } from "@/lib/settings";
import { faqGroups } from "@/lib/faqs";
import { concernGuides, cityGuides } from "@/lib/guides";
import { breadcrumbJsonLd, faqJsonLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";

export const revalidate = 60; // cached for 60 s, refreshed when you save in admin

export const metadata: Metadata = {
  title: { absolute: "Hair Oil FAQ Pakistan | Delivery, Payment, Hair Fall, Shine | QVORZ" },
  description:
    "Answers to common questions about hair oil in Pakistan: best oil for hair fall, shiny and silky hair, rosemary and onion oil, JazzCash and Easypaisa payment, cash on delivery, delivery time and order tracking.",
  alternates: { canonical: "/faq" },
};

export default async function FaqPage() {
  const s = await getSettings();
  const groups = faqGroups(s["delivery.eta"]);
  const all = groups.flatMap((g) => g.faqs);

  return (
    <div className="mx-auto max-w-3xl px-5 pt-10 md:px-8">
      <JsonLd data={[faqJsonLd(all), breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "FAQ", path: "/faq" }])]} />
      <nav aria-label="Breadcrumb" className="text-sm text-clay">
        <Link href="/" className="hover:text-ink">Home</Link> / FAQ
      </nav>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight md:text-5xl">Hair oil questions, answered</h1>
      <p className="mt-3 text-ink/75">
        Ordering, payment, delivery, tracking and choosing a hair oil in Pakistan. Can&apos;t find your answer?{" "}
        <Link href="/contact" className="underline underline-offset-4">Contact us</Link>.
      </p>

      <ul className="mt-6 flex flex-wrap gap-2 text-sm">
        {groups.map((g) => (
          <li key={g.title}>
            <a href={`#${g.title.toLowerCase().replace(/\W+/g, "-")}`} className="inline-block border border-ink/30 px-4 py-1.5 hover:bg-ink hover:text-paper">{g.title}</a>
          </li>
        ))}
      </ul>

      {groups.map((g) => (
        <section key={g.title} id={g.title.toLowerCase().replace(/\W+/g, "-")} className="mt-12 scroll-mt-28">
          <h2 className="text-2xl font-semibold">{g.title}</h2>
          <div className="mt-4 divide-y divide-ink/15 border-y border-ink/20">
            {g.faqs.map((f) => (
              <details key={f.q} className="py-4">
                <summary className="cursor-pointer font-semibold">{f.q}</summary>
                <p className="mt-2 leading-relaxed text-ink/80">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      ))}

      <section className="mt-14">
        <h2 className="text-lg font-semibold">Read our hair oil guides</h2>
        <ul className="mt-3 flex flex-wrap gap-2 text-sm">
          {[...concernGuides(), ...cityGuides()].map((g) => (
            <li key={g.slug}>
              <Link href={`/guides/${g.slug}`} className="inline-block border border-ink/30 px-4 py-1.5 hover:bg-ink hover:text-paper">{g.label}</Link>
            </li>
          ))}
        </ul>
        <p className="mt-6"><Link href="/#shop" className="btn">Shop hair oils</Link></p>
      </section>
      <p className="mt-10 text-xs text-clay">General information about hair care, not medical advice. See a doctor for persistent hair loss or scalp problems.</p>
    </div>
  );
}
