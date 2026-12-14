"use client";

import { useCart } from "./CartProvider";

export default function CartButton() {
  const { count, setOpen, ready } = useCart();
  return (
    <button
      onClick={() => setOpen(true)}
      className="group flex items-center gap-2 text-sm font-semibold"
      aria-label={`Open cart, ${count} items`}
    >
      <span className="hidden sm:inline">Cart</span>
      <span className="grid h-8 min-w-8 place-items-center rounded-full bg-ink px-2 text-xs text-paper transition group-hover:bg-amber-deep">
        {ready ? count : 0}
      </span>
    </button>
  );
}
