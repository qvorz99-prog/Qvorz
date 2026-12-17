import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { adminHref } from "@/lib/adminpath";
import { getVapid } from "@/lib/vapid";
import NotifyBell from "@/components/admin/NotifyBell";
import LogoutButton from "@/components/admin/LogoutButton";

export const dynamic = "force-dynamic";

const NAV = [
  [adminHref(), "Overview"],
  [adminHref("/products"), "Products"],
  [adminHref("/orders"), "Orders"],
  [adminHref("/analytics"), "Analytics"],
  [adminHref("/notifications"), "Notifications"],
  [adminHref("/messages"), "Messages"],
  [adminHref("/integrations"), "Integrations"],
  [adminHref("/settings"), "Site text"],
  [adminHref("/reset"), "Reset test data"],
] as const;

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const vapid = await getVapid().catch(() => ({ pub: "", priv: "" }));
  return (
    <div className="min-h-screen md:flex">
      <aside className="bg-ink px-5 py-5 text-paper md:sticky md:top-0 md:h-screen md:w-56 md:shrink-0 md:py-8">
        <div className="flex items-center justify-between md:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-word-light.png" alt="QVORZ" className="h-5 w-auto" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-amber md:mt-2 md:block">Admin</span>
          <div className="md:mt-4"><NotifyBell base={adminHref()} vapidKey={vapid.pub} /></div>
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
