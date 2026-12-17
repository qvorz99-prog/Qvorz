"use client";

import { useState } from "react";
import { useCart } from "./CartProvider";
import { flyToCart } from "@/lib/fly";

type P = { id: string; slug: string; name: string; price: number; size: string; image: string | null; max: number };

export default function QuickAdd({ p }: { p: P }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const [busy, setBusy] = useState(false);

  if (p.max <= 0) {
    return <button disabled className="btn-ghost mt-3 w-full !py-3">Sold out</button>;
  }
  return (
    <button
      className="btn-ghost mt-3 w-full !py-3"
      disabled={busy}
      onClick={async (e) => {
        setBusy(true);
        await flyToCart(e.currentTarget);
        add({ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, size: p.size, max: p.max });
        setAdded(true);
        setBusy(false);
        setTimeout(() => setAdded(false), 1500);
      }}
    >
      {added ? "Added ✓" : "Add to cart"}
    </button>
  );
}
