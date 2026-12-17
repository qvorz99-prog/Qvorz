import Link from "next/link";
import CartButton from "./CartButton";
import MobileMenu from "./MobileMenu";
import ThemeToggle from "./ThemeToggle";
import ThemedImg from "./ThemedImg";

export default function Header({ announce }: { announce: string }) {
  const words = announce.split("|").map((s) => s.trim()).filter(Boolean);
  const items = words.length ? words : [announce];
  return (
    <header className="sticky top-0 z-50 print:hidden">
      <div className="group overflow-hidden bg-forest py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-paper">
        <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]" aria-label={items.join(". ")}>
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className="flex shrink-0 items-center" aria-hidden>
              {items.map((w, i) => (
                <span key={`${n}-${i}`} className="flex items-center whitespace-nowrap">
                  <span className="px-6">{w}</span>
                  <span className="opacity-50">&bull;</span>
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
          <Link href="/" aria-label="QVORZ home" className="flex items-center gap-2 transition hover:scale-[1.03]">
            <ThemedImg light="/logo-mark-dark.png" dark="/logo-mark-light.png" alt="" className="h-9 w-auto" />
            <ThemedImg light="/logo-word-dark.png" dark="/logo-word-light.png" alt="QVORZ" className="h-5 w-auto" />
          </Link>
          <div className="flex items-center justify-end gap-3">
            <ThemeToggle />
            <CartButton />
          </div>
        </div>
      </div>
    </header>
  );
}
