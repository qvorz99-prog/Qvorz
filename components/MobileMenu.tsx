"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ThemedImg from "./ThemedImg";

const LINKS: [string, string][] = [
  ["Home", "/"],
  ["Shop all oils", "/#shop"],
  ["Hair oil guides", "/guides"],
  ["Track your order", "/track"],
  ["FAQ", "/faq"],
  ["About us", "/about"],
  ["Contact us", "/contact"],
  ["Become a reseller", "/reseller"],
];

export default function MobileMenu() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className="-ml-2 grid h-11 w-11 place-items-center">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M3 6h18M3 12h18M3 18h18" />
        </svg>
      </button>

      <div className={`fixed inset-0 z-[80] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
        <div onClick={() => setOpen(false)} className={`absolute inset-0 bg-ink/50 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} />
        <nav
          aria-label="Main menu"
          className={`absolute left-0 top-0 flex h-full w-[82%] max-w-sm flex-col bg-paper shadow-2xl transition-transform duration-300 ${open ? "translate-x-0" : "-translate-x-full"}`}
        >
          <div className="flex items-center justify-between border-b border-ink/15 px-5 py-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <ThemedImg light="/logo-word-dark.png" dark="/logo-word-light.png" alt="QVORZ" className="h-6 w-auto" />
            <button onClick={() => setOpen(false)} className="text-sm font-semibold underline underline-offset-4">Close</button>
          </div>
          <ul className="flex-1 overflow-y-auto px-2 py-3">
            {LINKS.map(([label, href]) => (
              <li key={href}>
                <Link href={href} onClick={() => setOpen(false)} className="flex items-center justify-between rounded-md px-3 py-3.5 text-[17px] font-medium hover:bg-bone">
                  {label}
                  <span aria-hidden className="text-clay">›</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </>
  );
}
