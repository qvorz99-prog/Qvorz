import Link from "next/link";

export default function Footer({ s }: { s: Record<string, string> }) {
  const wa = s["contact.whatsapp"].replace(/\D/g, "");
  return (
    <footer className="mt-20 bg-ink text-paper">
      <div className="mx-auto grid max-w-5xl gap-10 px-5 pb-10 pt-14 md:grid-cols-3 md:px-6">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-full-light.png" alt="QVORZ" className="h-32 w-auto" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-paper/75">{s["footer.blurb"]}</p>
        </div>
        <div>
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9B35C]">Explore</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-paper/80">
            <li><Link href="/#shop" className="hover:text-paper">Shop all oils</Link></li>
            <li><Link href="/guides" className="hover:text-paper">Hair oil guides</Link></li>
            <li><Link href="/track" className="hover:text-paper">Track your order</Link></li>
            <li><Link href="/about" className="hover:text-paper">About us</Link></li>
            <li><Link href="/contact" className="hover:text-paper">Contact us</Link></li>
            <li><Link href="/reseller" className="hover:text-paper">Become a reseller</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D9B35C]">Talk to us</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-paper/80">
            {s["contact.email"] && <li><a href={`mailto:${s["contact.email"]}`} className="hover:text-paper">{s["contact.email"]}</a></li>}
            {s["contact.phone"] && <li><a href={`tel:${s["contact.phone"]}`} className="hover:text-paper">{s["contact.phone"]}</a></li>}
            {wa && <li><a href={`https://wa.me/${wa}`} className="hover:text-paper" target="_blank" rel="noreferrer">WhatsApp</a></li>}
            {s["contact.instagram"] && <li><a href={s["contact.instagram"]} className="hover:text-paper" target="_blank" rel="noreferrer">Instagram</a></li>}
            <li><Link href="/contact" className="hover:text-paper">Send a message</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-paper/15">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-5 py-4 text-xs text-paper/55 md:px-6">
          <span>© {new Date().getFullYear()} QVORZ. All rights reserved.</span>
          <span>Cash on delivery · JazzCash · Easypaisa</span>
        </div>
      </div>
    </footer>
  );
}
