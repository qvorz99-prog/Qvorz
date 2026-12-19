"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "./CartProvider";
import { flyToCart } from "@/lib/fly";
import { discountPct, money } from "@/lib/format";
import { lineId, vOk, type Variant } from "@/lib/variants";

type P = {
  id: string;
  slug: string;
  name: string;
  price: number;
  size: string;
  image: string | null;
  max: number; // how many can be bought (0 = sold out)
};

type V = Pick<Variant, "id" | "label" | "price" | "oldPrice" | "stock" | "inStock">;

export default function BuyBox({
  p,
  buyLabel,
  cartLabel,
  variants = [],
  defaultVariantId,
}: {
  p: P;
  buyLabel: string;
  cartLabel: string;
  variants?: V[];
  defaultVariantId?: string;
}) {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [sel, setSel] = useState(defaultVariantId ?? variants[0]?.id ?? "");
  const { add } = useCart();
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  const v = variants.find((x) => x.id === sel);
  const price = v ? v.price : p.price;
  const max = v ? (vOk(v) ? v.stock : 0) : p.max;
  const soldOut = max <= 0;
  const off = v ? discountPct(v.price, v.oldPrice) : 0;

  const item = {
    id: lineId(p.id, v?.id),
    slug: p.slug,
    name: p.name,
    price,
    image: p.image,
    size: v ? v.label : p.size,
    max,
  };

  async function addToCart(e: React.MouseEvent<HTMLButtonElement>) {
    setBusy(true);
    await flyToCart(e.currentTarget);
    add(item, qty);
    setAdded(true);
    setBusy(false);
    setTimeout(() => setAdded(false), 1800);
  }

  function buyNow() {
    add(item, qty);
    router.push("/checkout");
  }

  return (
    <div>
      {v && (
        <>
          <div className="mt-8 flex flex-wrap items-baseline gap-3 tabular-nums">
            <span className="text-4xl font-semibold">{money(v.price)}</span>
            {v.oldPrice && v.oldPrice > v.price && (
              <>
                <span className="text-xl text-clay line-through">{money(v.oldPrice)}</span>
                <span className="rounded-full bg-amber px-3 py-1 text-xs text-paper">{off}% off</span>
              </>
            )}
          </div>

          <div className="mt-6" role="radiogroup" aria-label="Size">
            <span className="label">Size</span>
            <div className="flex flex-wrap gap-2">
              {variants.map((x) => {
                const on = x.id === sel;
                return (
                  <button
                    key={x.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => { setSel(x.id); setQty(1); }}
                    className={`px-5 py-2.5 text-sm transition ${on ? "bg-ink text-paper" : "border border-ink/50 hover:border-ink"} ${vOk(x) ? "" : "opacity-60"}`}
                  >
                    {x.label}
                    <span className="ml-2 text-xs opacity-80">{money(x.price)}</span>
                    {!vOk(x) && <span className="ml-1 text-xs">(sold out)</span>}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-5 flex items-center gap-2 text-sm font-semibold">
            <span className={`inline-block h-2.5 w-2.5 rounded-full ${soldOut ? "bg-red-700" : max <= 5 ? "bg-orange-600" : "bg-emerald-700"}`} />
            {soldOut ? "Out of stock" : max <= 5 ? `Only ${max} left` : "In stock"}
          </p>
        </>
      )}

      {soldOut ? (
        <button disabled className="btn-ghost mt-6 w-full py-4 text-base">
          Currently sold out
        </button>
      ) : (
        <div className="mt-6">
          <span className="label">Quantity</span>
          <div className="inline-flex items-center border border-ink/60">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-11 w-11 text-xl leading-none" aria-label="Decrease quantity">−</button>
            <span className="w-10 text-center tabular-nums">{qty}</span>
            <button onClick={() => setQty((q) => Math.min(max, q + 1))} disabled={qty >= max} className="h-11 w-11 text-xl leading-none disabled:opacity-30" aria-label="Increase quantity">+</button>
          </div>

          <div className="mt-5 grid gap-3">
            <button onClick={addToCart} disabled={busy} className="btn-ghost w-full py-4 text-base">
              {added ? "Added ✓" : cartLabel}
            </button>
            <button
              onClick={buyNow}
              className="relative isolate animate-pulseRing overflow-hidden bg-ink px-6 py-4 text-base font-medium tracking-[0.1em] text-paper transition hover:bg-amber active:scale-[.98]"
            >
              <span className="relative z-10">{buyLabel}</span>
              <span aria-hidden className="absolute inset-y-0 -left-1/3 z-0 w-1/3 animate-shine bg-gradient-to-r from-transparent via-paper/40 to-transparent" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
