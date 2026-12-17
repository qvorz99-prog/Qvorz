import Link from "next/link";
import { adminHref } from "@/lib/adminpath";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { fmtDate, money } from "@/lib/format";
import { ORDER_STATUSES } from "@/lib/orders";
import { methodLabel } from "@/lib/pay";

export const dynamic = "force-dynamic";

export default async function OrdersAdmin({ searchParams }: { searchParams: { status?: string } }) {
  await requireAdmin();
  const filter = (ORDER_STATUSES as readonly string[]).includes(searchParams.status ?? "") ? searchParams.status : undefined;
  const orders = await prisma.order.findMany({
    where: filter ? { status: filter } : undefined,
    orderBy: { id: "desc" },
    include: { items: true },
  });

  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-4xl">Orders</h1>
        <div className="flex flex-wrap gap-2">
          <Link href={adminHref(`/print${filter ? `?status=${filter}` : ""}`)} target="_blank" className="btn-ghost !px-4 !py-2 text-sm">Print slips{filter ? "" : " (new + confirmed)"}</Link>
          <a href={`/api/admin-export${filter ? `?status=${filter}` : ""}`} className="btn-ghost !px-4 !py-2 text-sm">Download CSV for courier</a>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2 text-xs font-bold">
        {[undefined, ...ORDER_STATUSES].map((s) => (
          <Link
            key={s ?? "all"}
            href={s ? adminHref(`/orders?status=${s}`) : adminHref("/orders")}
            className={`rounded-full border-2 border-ink px-3.5 py-1.5 ${filter === s ? "bg-ink text-paper" : "hover:bg-bone"}`}
          >
            {s ?? "ALL"}
          </Link>
        ))}
      </div>

      <div className="mt-6 divide-y divide-ink/15 border-y border-ink/30">
        {orders.length === 0 && <p className="py-8 text-sm text-clay">No orders here yet.</p>}
        {orders.map((o) => (
          <Link key={o.id} href={adminHref(`/orders/${o.id}`)} className="grid gap-x-4 gap-y-1 py-4 hover:bg-bone/60 sm:grid-cols-[5rem_1fr_9rem_8rem_7rem] sm:items-center">
            <b>#{o.id + 1000}</b>
            <span>
              {o.name} <span className="text-sm text-clay">· {o.city}</span>
              <span className="block text-xs text-clay">
                {o.items.map((i) => `${i.name} ×${i.qty}`).join(", ")}
              </span>
            </span>
            <span className="text-sm text-clay">{fmtDate(o.createdAt)}</span>
            <span className="text-sm">
              <span className="tabular-nums font-semibold">{money(o.total)}</span>
              <span className="block text-xs text-clay">
                {methodLabel(o.paymentMethod)} · {o.paymentStatus}
              </span>
            </span>
            <span className={`w-fit rounded-full px-2.5 py-0.5 text-[11px] font-bold ${o.status === "CANCELLED" ? "bg-red-700 text-white" : "bg-ink text-paper"}`}>
              {o.status}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
