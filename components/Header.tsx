import Link from "next/link";
import CartButton from "./CartButton";
import MobileMenu from "./MobileMenu";

export default function Header({ announce }: { announce: string }) {
  const words = announce.split("|").map((s) => s.trim()).filter(Boolean);
  const items = words.length ? words : [announce];
  return (
    <header className="sticky top-0 z-50">
      <div className="overflow-hidden bg-forest py-2 text-xs font-medium tracking-wide text-paper">
        <div className="flex w-max animate-marquee" aria-hidden>
          {[0, 1].map((n) => (
            <div key={n} className="flex shrink-0 items-center">
              {items.map((w, i) => (
                <span key={`${n}-${i}`} className="flex items-center whitespace-nowrap">
                  <span className="px-6">{w}</span>
                  <span className="opacity-60">•</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      {/* no blur here: it would trap the fixed menu drawer inside the header */}
      <div className="border-b border-ink/10 bg-paper">
        <div className="mx-auto grid max-w-5xl grid-cols-[1fr_auto_1fr] items-center px-4 py-2 md:px-6">
          <div className="flex"><MobileMenu /></div>
          <Link href="/" aria-label="QVORZ home" className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-mark-dark.png" alt="" className="h-9 w-auto" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo-word-dark.png" alt="QVORZ" className="h-5 w-auto" />
          </Link>
          <div className="flex justify-end"><CartButton /></div>
        </div>
      </div>
    </header>
  );
}
