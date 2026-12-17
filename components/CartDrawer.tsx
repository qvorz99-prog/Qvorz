"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useCart } from "./CartProvider";
import Bottle from "./Bottle";
import { DELIVERY, money } from "@/lib/format";

export default function CartDrawer() {
  const { items, open, setOpen, setQty, remove, subtotal } = useCart();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, setOpen]);

  return (
    <div className={`fixed inset-0 z-[80] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div
        onClick={() => setOpen(false)}
        className={`absolute inset-0 bg-ink/50 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        role="dialog"
        aria-label="Shopping cart"
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-paper shadow-2xl transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-ink/20 px-6 py-5">
          <h2 className="font-display text-2xl">Your cart</h2>
          <button onClick={() => setOpen(false)} className="text-sm font-semibold underline underline-offset-4">
            Close
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6">
          {items.length === 0 ? (
            <div className="grid h-full place-items-center text-center">
              <div>
                <Bottle className="mx-auto h-28 opacity-60" />
                <p className="mt-4 font-display text-xl">Nothing here yet.</p>
                <button onClick={() => setOpen(false)} className="btn-ghost mt-5">
                  Keep browsing
                </button>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-ink/15">
              {items.map((i) => (
                <li key={i.id} className="flex gap-4 py-5">
                  <div className="grid h-24 w-20 shrink-0 place-items-center overflow-hidden rounded bg-bone">
                    {i.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={i.image} alt={`${i.name} hair oil`} className="h-full w-full object-cover" />
                    ) : (
                      <Bottle className="h-16" />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col">
                    <Link
                      href={`/product/${i.slug}`}
                      onClick={() => setOpen(false)}
                      className="font-display text-lg leading-tight hover:text-amber-deep"
                    >
                      {i.name}
                    </Link>
                    <span className="text-xs uppercase tracking-widest text-clay">{i.size}</span>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center rounded-full border border-ink/30">
                        <button
                          onClick={() => setQty(i.id, i.qty - 1)}
                          className="h-8 w-8 text-lg leading-none"
                          aria-label="Decrease"
                        >
                          −
                        </button>
                        <span className="w-6 text-center text-sm tabular-nums">{i.qty}</span>
                        <button
                          onClick={() => setQty(i.id, i.qty + 1)}
                          className="h-8 w-8 text-lg leading-none disabled:opacity-30"
                          disabled={i.qty >= i.max}
                          aria-label="Increase"
                        >
                          +
                        </button>
                      </div>
                      <span className="font-semibold tabular-nums">{money(i.price * i.qty)}</span>
                    </div>
                    <button
                      onClick={() => remove(i.id)}
                      className="mt-2 self-start text-xs text-clay underline underline-offset-4"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-ink/20 px-6 py-5">
            <div className="flex justify-between text-sm">
              <span>Subtotal</span>
              <span className="tabular-nums">{money(subtotal)}</span>
            </div>
            <div className="mt-1 flex justify-between text-sm text-clay">
              <span>Delivery</span>
              <span className="tabular-nums">{money(DELIVERY)}</span>
            </div>
            <div className="mt-3 flex justify-between font-display text-xl">
              <span>Total</span>
              <span className="tabular-nums">{money(subtotal + DELIVERY)}</span>
            </div>
            <Link href="/checkout" onClick={() => setOpen(false)} className="btn mt-4 w-full py-4">
              Checkout
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
