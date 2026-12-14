"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "./CartProvider";

type P = {
  id: string;
  slug: string;
  name: string;
  price: number;
  size: string;
  image: string | null;
  max: number; // how many can be bought (0 = sold out)
};

export default function BuyBox({ p, buyLabel, cartLabel }: { p: P; buyLabel: string; cartLabel: string }) {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const { add, setOpen } = useCart();
  const router = useRouter();
  const soldOut = p.max <= 0;

  const item = { id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, size: p.size, max: p.max };

  function addToCart() {
    add(item, qty);
    setAdded(true);
    setOpen(true);
    setTimeout(() => setAdded(false), 1800);
  }

  function buyNow() {
    add(item, qty);
    router.push("/checkout");
  }

  if (soldOut) {
    return (
      <button disabled className="btn-ghost mt-8 w-full py-4 text-base">
        Currently sold out
      </button>
    );
  }

  return (
    <div className="mt-8">
      <div className="flex items-center gap-4">
        <span className="label !mb-0">Quantity</span>
        <div className="flex items-center rounded-full border-2 border-ink">
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="h-10 w-10 text-xl leading-none"
            aria-label="Decrease quantity"
          >
            −
          </button>
          <span className="w-8 text-center font-semibold tabular-nums">{qty}</span>
          <button
            onClick={() => setQty((q) => Math.min(p.max, q + 1))}
            disabled={qty >= p.max}
            className="h-10 w-10 text-xl leading-none disabled:opacity-30"
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <button
          onClick={buyNow}
          className="relative isolate animate-pulseRing overflow-hidden rounded-full bg-forest px-6 py-4 text-base font-bold text-paper transition hover:scale-[1.02] active:scale-95"
        >
          <span className="relative z-10">{buyLabel} →</span>
          <span
            aria-hidden
            className="absolute inset-y-0 -left-1/3 z-0 w-1/3 animate-shine bg-gradient-to-r from-transparent via-white/40 to-transparent"
          />
        </button>
        <button onClick={addToCart} className="btn-ghost py-4 text-base">
          {added ? "Added ✓" : cartLabel}
        </button>
      </div>
    </div>
  );
}
