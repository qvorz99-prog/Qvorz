import Link from "next/link";
import { adminHref } from "@/lib/adminpath";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { fmtDate, money } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function Overview() {
  await requireAdmin();
  const [newOrders, products, lowStock, paid, recent, newMessages] = await Promise.all([
    prisma.order.count({ where: { status: "NEW" } }),
    prisma.product.count(),
    prisma.product.count({ where: { OR: [{ stock: { lte: 5 } }, { inStock: false }] } }),
    prisma.order.aggregate({ _sum: { total: true }, where: { paymentStatus: "PAID", status: { not: "CANCELLED" } } }),
    prisma.order.findMany({ orderBy: { id: "desc" }, take: 6 }),
    prisma.inquiry.count({ where: { handled: false } }),
  ]);

  const stats = [
    ["New orders", String(newOrders)],
    ["New messages", String(newMessages)],
    ["Products", String(products)],
    ["Low / out of stock", String(lowStock)],
    ["Paid online", money(paid._sum.total ?? 0)],
  ];

  return (
    <div className="max-w-5xl">
      <h1 className="font-display text-4xl">Overview</h1>
      <div className="mt-8 grid grid-cols-2 gap-px border-2 border-ink bg-ink lg:grid-cols-5">
        {stats.map(([k, v]) => (
          <div key={k} className="bg-paper p-5">
            <p className="label">{k}</p>
            <p className="font-display text-3xl tabular-nums">{v}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 flex items-baseline justify-between">
        <h2 className="font-display text-2xl">Latest orders</h2>
        <Link href={adminHref("/orders")} className="text-sm font-semibold underline underline-offset-4">All orders</Link>
      </div>
      <div className="mt-4 divide-y divide-ink/15 border-y border-ink/30">
        {recent.length === 0 && <p className="py-6 text-sm text-clay">No orders yet.</p>}
        {recent.map((o) => (
          <Link key={o.id} href={adminHref(`/orders/${o.id}`)} className="flex flex-wrap items-center justify-between gap-2 py-3 hover:bg-bone/60">
            <span><b>#{o.id + 1000}</b> · {o.name}</span>
            <span className="text-sm text-clay">{fmtDate(o.createdAt)}</span>
            <span className="tabular-nums">{money(o.total)}</span>
            <span className="rounded-full bg-ink px-2.5 py-0.5 text-[11px] font-bold text-paper">{o.status}</span>
          </Link>
        ))}
      </div>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link href={adminHref("/products/new")} className="btn">+ Add product</Link>
        <Link href={adminHref("/settings")} className="btn-ghost">Edit site text</Link>
      </div>
    </div>
  );
}
