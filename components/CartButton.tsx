"use client";

import { useEffect, useRef } from "react";
import { useCart } from "./CartProvider";

export default function CartButton() {
  const { count, setOpen, ready } = useCart();
  const badge = useRef<HTMLSpanElement>(null);
  const prev = useRef(0);

  // bounce the number whenever something is added
  useEffect(() => {
    if (!ready) return;
    if (count > prev.current && badge.current) {
      badge.current.classList.remove("animate-bump");
      void badge.current.offsetWidth;
      badge.current.classList.add("animate-bump");
    }
    prev.current = count;
  }, [count, ready]);

  return (
    <button
      onClick={() => setOpen(true)}
      data-cart-target
      className="group flex items-center gap-2 text-sm font-semibold"
      aria-label={`Open cart, ${count} items`}
    >
      <span className="hidden sm:inline">Cart</span>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="transition group-hover:-rotate-6 group-hover:scale-110">
        <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z" />
        <path d="M9 8V7a3 3 0 0 1 6 0v1" />
      </svg>
      <span ref={badge} className="grid h-7 min-w-7 place-items-center rounded-full bg-ink px-2 text-xs text-paper">
        {ready ? count : 0}
      </span>
    </button>
  );
}
