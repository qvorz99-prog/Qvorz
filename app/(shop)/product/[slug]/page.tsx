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
import { abs, breadcrumbJsonLd } from "@/lib/seo";
import { CURRENCY } from "@/lib/format";

export const dynamic = "force-dynamic";

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await prisma.product.findUnique({ where: { slug: params.slug } });
  if (!p || !p.active) return {};
  const title = `${p.name}${p.size ? " " + p.size : ""} Hair Oil in Pakistan`;
  const desc = (p.about || p.tagline || `${p.name} hair oil from QVORZ.`).slice(0, 155);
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
    prisma.product.findUnique({ where: { slug: params.slug } }),
    getSettings(),
  ]);
  if (!p || !p.active) notFound();

  const others = await prisma.product.findMany({
    where: { active: true, NOT: { id: p.id } },
    take: 3,
    orderBy: { createdAt: "asc" },
  });

  const images = parseImages(p.images);
  const off = discountPct(p.price, p.oldPrice);
  const ok = isAvailable(p);
  const low = ok && p.stock <= 5;

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: [p.about, p.description].filter(Boolean).join(" ") || p.tagline || p.name,
    sku: p.id,
    ...(images.length ? { image: images.map(abs) } : {}),
    brand: { "@type": "Brand", name: "QVORZ" },
    offers: {
      "@type": "Offer",
      url: abs(`/product/${p.slug}`),
      priceCurrency: CURRENCY,
      price: p.price,
      itemCondition: "https://schema.org/NewCondition",
      availability: ok ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: { "@id": abs("/#org") },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingRate: { "@type": "MonetaryAmount", value: DELIVERY, currency: CURRENCY },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "PK" },
      },
    },
  };

  return (
    <>
      <JsonLd
        data={[
          productLd,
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
          <Gallery images={images} name={p.name} />
        </div>

        <div className="md:col-span-6 lg:col-span-5 lg:col-start-8">
          <p className="eyebrow">{p.size}</p>
          <h1 className="mt-4 font-display text-5xl font-medium leading-[1.02] md:text-6xl">{p.name}</h1>
          {p.tagline && <p className="mt-3 font-display text-xl text-clay">{p.tagline}</p>}

          <div className="mt-8 flex flex-wrap items-baseline gap-3 tabular-nums">
            <span className="text-4xl font-semibold">{money(p.price)}</span>
            {p.oldPrice && p.oldPrice > p.price && (
              <>
                <span className="text-xl text-clay line-through">{money(p.oldPrice)}</span>
                <span className="rounded-full bg-amber px-2.5 py-0.5 text-xs font-bold text-white">{off}% off</span>
              </>
            )}
          </div>

          <p className="mt-4 flex items-center gap-2 text-sm font-semibold">
            <span
              className={`inline-block h-2.5 w-2.5 rounded-full ${
                !ok ? "bg-red-700" : low ? "bg-orange-600" : "bg-emerald-700"
              }`}
            />
            {!ok ? "Out of stock" : low ? `Only ${p.stock} left` : "In stock"}
          </p>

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
              <p className="font-display text-2xl">{p.size || "—"}</p>
            </div>
          </div>
        </div>
      </section>

      {others.length > 0 && (
        <section className="mx-auto max-w-5xl px-5 pt-24 md:px-8">
          <h2 className="font-display text-3xl md:text-4xl">Also on the shelf</h2>
          <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((o, i) => (
              <ProductCard key={o.id} p={o} index={i + 1} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
