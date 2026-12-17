"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "./CartProvider";
import { flyToCart } from "@/lib/fly";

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
  const { add } = useCart();
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const soldOut = p.max <= 0;

  const item = { id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, size: p.size, max: p.max };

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

  if (soldOut) {
    return (
      <button disabled className="btn-ghost mt-6 w-full py-4 text-base">
        Currently sold out
      </button>
    );
  }

  return (
    <div className="mt-6">
      <span className="label">Quantity</span>
      <div className="inline-flex items-center border border-ink/60">
        <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-11 w-11 text-xl leading-none" aria-label="Decrease quantity">−</button>
        <span className="w-10 text-center tabular-nums">{qty}</span>
        <button onClick={() => setQty((q) => Math.min(p.max, q + 1))} disabled={qty >= p.max} className="h-11 w-11 text-xl leading-none disabled:opacity-30" aria-label="Increase quantity">+</button>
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
  );
}
