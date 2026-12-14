import Link from "next/link";
import Bottle from "./Bottle";
import QuickAdd from "./QuickAdd";
import { discountPct, isAvailable, money, parseImages } from "@/lib/format";

export type CardProduct = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  size: string;
  price: number;
  oldPrice: number | null;
  inStock: boolean;
  stock: number;
  images: string;
};

export default function ProductCard({ p, index }: { p: CardProduct; index: number }) {
  const img = parseImages(p.images)[0];
  const off = discountPct(p.price, p.oldPrice);
  const ok = isAvailable(p);

  return (
    <div className="flex flex-col rounded-md border border-ink/10 bg-white p-2.5 sm:p-3">
      <Link href={`/product/${p.slug}`} className="group block" aria-label={`${p.name}, ${money(p.price)}`}>
        <div className="relative aspect-square overflow-hidden rounded bg-bone">
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt={`${p.name} ${p.size} hair oil`} loading="lazy" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Bottle index={index} className="h-[76%] transition-transform duration-300 group-hover:scale-105" />
            </div>
          )}
          {ok && off > 0 && (
            <span className="absolute left-2 top-2 rounded bg-amber px-2 py-0.5 text-[11px] font-bold text-white">{off}% off</span>
          )}
          {!ok && (
            <span className="absolute left-2 top-2 rounded bg-ink px-2 py-0.5 text-[11px] font-bold text-paper">Sold out</span>
          )}
        </div>
        <h3 className="mt-3 text-[15px] font-semibold leading-snug">{p.name}</h3>
        <p className="mt-0.5 line-clamp-1 text-xs text-clay">{[p.size, p.tagline].filter(Boolean).join(" · ")}</p>
        <p className="mt-2 flex flex-wrap items-baseline gap-x-2 tabular-nums">
          <span className="font-semibold">{money(p.price)}</span>
          {p.oldPrice && p.oldPrice > p.price && <span className="text-xs text-clay line-through">{money(p.oldPrice)}</span>}
        </p>
      </Link>
      <div className="mt-auto">
        <QuickAdd p={{ id: p.id, slug: p.slug, name: p.name, price: p.price, size: p.size, image: img ?? null, max: ok ? p.stock : 0 }} />
      </div>
    </div>
  );
}
