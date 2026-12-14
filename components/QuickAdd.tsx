"use client";

import { useState } from "react";
import { useCart } from "./CartProvider";

type P = { id: string; slug: string; name: string; price: number; size: string; image: string | null; max: number };

export default function QuickAdd({ p }: { p: P }) {
  const { add, setOpen } = useCart();
  const [added, setAdded] = useState(false);

  if (p.max <= 0) {
    return <button disabled className="btn-ghost mt-3 w-full !py-2.5">Sold out</button>;
  }
  return (
    <button
      className="btn mt-3 w-full !py-2.5"
      onClick={() => {
        add({ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, size: p.size, max: p.max });
        setAdded(true);
        setOpen(true);
        setTimeout(() => setAdded(false), 1500);
      }}
    >
      {added ? "Added ✓" : "Add to cart"}
    </button>
  );
}
