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
  _count?: { variants: number };
};

export default function ProductCard({ p, index }: { p: CardProduct; index: number }) {
  const img = parseImages(p.images)[0];
  const off = discountPct(p.price, p.oldPrice);
  const ok = isAvailable(p);
  const sizes = p._count?.variants ?? 0;

  return (
    <div className="flex flex-col" data-card>
      <Link href={`/product/${p.slug}`} className="group block" aria-label={`${p.name}, ${money(p.price)}`}>
        <div className="relative aspect-square overflow-hidden bg-bone" data-fly>
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt={`${p.name} ${p.size} hair oil in Pakistan`} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Bottle index={index} className="h-[76%] transition-transform duration-300 group-hover:scale-105" />
            </div>
          )}
          {ok && off > 0 && (
            <span className="absolute bottom-3 left-3 rounded-full bg-amber px-3.5 py-1 text-sm text-paper">Sale</span>
          )}
          {!ok && (
            <span className="absolute bottom-3 left-3 rounded-full bg-ink px-3.5 py-1 text-sm text-paper">Sold out</span>
          )}
        </div>
        <h3 className="mt-3 text-[15px] leading-snug">{p.name}</h3>
        <p className="line-clamp-1 text-xs text-clay">{[p.size, p.tagline].filter(Boolean).join(" · ")}</p>
        <p className="mt-2 tabular-nums">
          {p.oldPrice && p.oldPrice > p.price && <span className="block text-sm text-clay line-through">{money(p.oldPrice)}</span>}
          <span className="text-[17px]">{sizes > 1 && <span className="mr-1 text-xs text-clay">From</span>}{money(p.price)}</span>
        </p>
      </Link>
      <div className="mt-auto">
        {sizes > 0 ? (
          <Link href={`/product/${p.slug}`} className="btn-ghost mt-3 w-full !py-3">{ok ? "Choose size" : "Sold out"}</Link>
        ) : (
          <QuickAdd p={{ id: p.id, slug: p.slug, name: p.name, price: p.price, size: p.size, image: img ?? null, max: ok ? p.stock : 0 }} />
        )}
      </div>
    </div>
  );
}
