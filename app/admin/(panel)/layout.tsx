import Link from "next/link";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import LogoutButton from "@/components/admin/LogoutButton";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false } };

const NAV = [
  ["/admin", "Overview"],
  ["/admin/products", "Products"],
  ["/admin/orders", "Orders"],
  ["/admin/messages", "Messages"],
  ["/admin/settings", "Site text"],
] as const;

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="min-h-screen md:flex">
      <aside className="bg-ink px-5 py-5 text-paper md:sticky md:top-0 md:h-screen md:w-56 md:shrink-0 md:py-8">
        <div className="flex items-center justify-between md:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-word-light.png" alt="QVORZ" className="h-5 w-auto" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-amber md:mt-2 md:block">Admin</span>
        </div>
        <nav className="mt-5 flex flex-wrap gap-x-5 gap-y-2 md:mt-10 md:flex-col md:gap-3">
          {NAV.map(([href, label]) => (
            <Link key={href} href={href} className="text-sm font-semibold text-paper/80 hover:text-amber">
              {label}
            </Link>
          ))}
          <Link href="/" target="_blank" className="text-sm text-paper/60 hover:text-paper md:mt-6">
            View website ↗
          </Link>
          <LogoutButton />
        </nav>
      </aside>
      <div className="min-w-0 flex-1 px-5 py-8 md:px-10 md:py-10">{children}</div>
    </div>
  );
}
