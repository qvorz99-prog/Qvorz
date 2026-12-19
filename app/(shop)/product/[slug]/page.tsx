import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { DELIVERY, discountPct, isAvailable, money, parseImages } from "@/lib/format";
import Gallery from "@/components/Gallery";
import BuyBox from "@/components/BuyBox";
import ProductCard from "@/components/ProductCard";
import JsonLd from "@/components/JsonLd";
import TrackEvent from "@/components/TrackEvent";
import { defaultVariant, vOk } from "@/lib/variants";
import { abs, breadcrumbJsonLd, faqJsonLd } from "@/lib/seo";
import { productFaqs } from "@/lib/faqs";
import { concernGuides, cityGuides } from "@/lib/guides";
import { CURRENCY } from "@/lib/format";

export const revalidate = 60; // cached for 60 s, refreshed when you save in admin

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await prisma.product.findUnique({ where: { slug: params.slug } });
  if (!p || !p.active) return {};
  const title = p.seoTitle || `${p.name}${p.size ? " " + p.size : ""} Hair Oil in Pakistan`;
  const desc = (p.seoDescription || p.about || p.tagline || `${p.name} hair oil from QVORZ.`).slice(0, 160);
  const img = parseImages(p.images)[0];
  return {
    title,
    description: `${desc} Cash on delivery across Pakistan.`,
    alternates: { canonical: `/product/${p.slug}` },
    openGraph: { type: "website", title, description: desc, url: `/product/${p.slug}`, ...(img ? { images: [{ url: img }] } : {}) },
  };
}

export default async function ProductPage({ params }: Props) {
  const [p, s] = await Promise.all([
    prisma.product.findUnique({ where: { slug: params.slug }, include: { variants: { orderBy: { position: "asc" } } } }),
    getSettings(),
  ]);
  if (!p || !p.active) notFound();

  const others = await prisma.product.findMany({
    where: { active: true, NOT: { id: p.id } },
    take: 3,
    orderBy: { createdAt: "asc" },
    include: { _count: { select: { variants: true } } },
  });

  const images = parseImages(p.images);
  const off = discountPct(p.price, p.oldPrice);
  const ok = isAvailable(p);
  const low = ok && p.stock <= 5;
  const vs = p.variants;
  const dv = defaultVariant(vs);
  const faqs = productFaqs(p, s["delivery.eta"], vs);

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: [p.about, p.description].filter(Boolean).join(" ") || p.tagline || p.name,
    sku: p.id,
    ...(images.length ? { image: images.map(abs) } : {}),
    brand: { "@type": "Brand", name: "QVORZ" },
    category: "Hair oil",
    url: abs(`/product/${p.slug}`),
    offers: (vs.length ? vs : [null]).map((v) => ({
      "@type": "Offer",
      ...(v ? { name: `${p.name} ${v.label}`, sku: v.id } : {}),
      url: abs(`/product/${p.slug}`),
      priceCurrency: CURRENCY,
      price: v ? v.price : p.price,
      itemCondition: "https://schema.org/NewCondition",
      availability: (v ? vOk(v) : ok) ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: { "@id": abs("/#org") },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: DELIVERY, currency: CURRENCY },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "PK" },
      },
    })),
  };

  return (
    <>
      <TrackEvent event="ViewContent" items={[{ id: p.id, name: p.name, price: dv ? dv.price : p.price, qty: 1 }]} />
      <JsonLd
        data={[
          productLd,
          faqJsonLd(faqs),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Hair oils", path: "/#shop" },
            { name: p.name, path: `/product/${p.slug}` },
          ]),
        ]}
      />
      <div className="mx-auto max-w-5xl px-5 pt-8 md:px-8">
        <Link href="/#shop" className="text-sm font-semibold text-clay hover:text-ink">
          ← All oils
        </Link>
      </div>

      <section className="mx-auto grid max-w-5xl gap-12 px-5 pb-8 pt-8 md:grid-cols-12 md:px-8 md:pt-12">
        <div className="md:col-span-6 md:sticky md:top-32 md:self-start">
          <Gallery images={images} name={`${p.name} ${p.size} hair oil`.replace(/\s+/g, " ")} />
        </div>

        <div className="md:col-span-6 lg:col-span-5 lg:col-start-8">
          <p className="text-xs uppercase tracking-[0.2em] text-clay">QVORZ</p>
          <h1 className="mt-2 text-4xl font-normal leading-tight md:text-5xl">{p.name} hair oil</h1>
          {p.tagline && <p className="mt-2 text-lg text-clay">{p.tagline}</p>}

          {vs.length === 0 && (<>
          <div className="mt-8 flex flex-wrap items-baseline gap-3 tabular-nums">
            <span className="text-4xl font-semibold">{money(p.price)}</span>
            {p.oldPrice && p.oldPrice > p.price && (
              <>
                <span className="text-xl text-clay line-through">{money(p.oldPrice)}</span>
                <span className="rounded-full bg-amber px-3 py-1 text-xs text-paper">{off}% off</span>
              </>
            )}
          </div>

          {p.size && (
            <div className="mt-6">
              <span className="label">Size</span>
              <span className="inline-block rounded-full bg-ink px-6 py-2.5 text-sm text-paper">{p.size}</span>
            </div>
          )}

          <p className="mt-5 flex items-center gap-2 text-sm font-semibold">
            <span
              className={`inline-block h-2.5 w-2.5 rounded-full ${
                !ok ? "bg-red-700" : low ? "bg-orange-600" : "bg-emerald-700"
              }`}
            />
            {!ok ? "Out of stock" : low ? `Only ${p.stock} left` : "In stock"}
          </p>
          </>)}

          <BuyBox
            p={{
              id: p.id,
              slug: p.slug,
              name: p.name,
              price: p.price,
              size: p.size,
              image: images[0] ?? null,
              max: ok ? p.stock : 0,
            }}
            variants={vs.map((v) => ({ id: v.id, label: v.label, price: v.price, oldPrice: v.oldPrice, stock: v.stock, inStock: v.inStock }))}
            defaultVariantId={dv?.id}
            buyLabel={s["buy.label"]}
            cartLabel={s["cart.label"]}
          />
          <p className="mt-3 text-xs text-clay">
            Delivery {money(DELIVERY)} flat · {s["delivery.eta"]} · Cash on delivery, JazzCash, Easypaisa
          </p>

          <div className="mt-12 divide-y divide-ink/20 border-y border-ink/20">
            {p.about && (
              <div className="py-6">
                <h2 className="label">About</h2>
                <p className="whitespace-pre-line leading-relaxed text-ink/80">{p.about}</p>
              </div>
            )}
            {p.description && (
              <div className="py-6">
                <h2 className="label">Description</h2>
                <p className="whitespace-pre-line leading-relaxed text-ink/80">{p.description}</p>
              </div>
            )}
            <div className="py-6">
              <h2 className="label">Quantity</h2>
              <p className="text-2xl">{p.size || "—"}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 pt-16 md:px-8">
        <h2 className="text-2xl font-semibold">Questions about {p.name}</h2>
        <div className="mt-4 divide-y divide-ink/15 border-y border-ink/20">
          {faqs.map((f) => (
            <details key={f.q} className="py-4">
              <summary className="cursor-pointer font-semibold">{f.q}</summary>
              <p className="mt-2 leading-relaxed text-ink/80">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-3 text-sm"><Link href="/faq" className="underline underline-offset-4">More questions and answers</Link></p>
      </section>

      <section className="mx-auto max-w-5xl px-5 pt-10 md:px-8">
        <h2 className="text-lg font-semibold">Hair oil guides</h2>
        <ul className="mt-3 flex flex-wrap gap-2 text-sm">
          {[...concernGuides(), ...cityGuides()].map((g) => (
            <li key={g.slug}>
              <Link href={`/guides/${g.slug}`} className="inline-block border border-ink/30 px-4 py-1.5 hover:bg-ink hover:text-paper">{g.label}</Link>
            </li>
          ))}
        </ul>
      </section>

      {others.length > 0 && (
        <section className="mx-auto max-w-5xl px-5 pt-14 md:px-8">
          <h2 className="text-2xl font-semibold">More QVORZ hair oils</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-3">
            {others.map((o, i) => (
              <ProductCard key={o.id} p={o} index={i + 1} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
