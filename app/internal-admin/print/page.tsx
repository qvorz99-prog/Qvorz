import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { fmtDate, money } from "@/lib/format";
import { ORDER_STATUSES, codAmount } from "@/lib/orders";
import { methodLabel } from "@/lib/pay";
import { getSettings } from "@/lib/settings";
import PrintButton from "@/components/PrintButton";

export const dynamic = "force-dynamic";

// Packing slip / courier slip. ?id=5 prints one order, ?status=CONFIRMED prints every order in that status.
export default async function PrintSlips({ searchParams }: { searchParams: { id?: string; status?: string } }) {
  await requireAdmin();
  const id = Number(searchParams.id);
  const status = (ORDER_STATUSES as readonly string[]).includes(searchParams.status ?? "") ? searchParams.status : undefined;
  const [orders, s] = await Promise.all([
    prisma.order.findMany({
      where: Number.isInteger(id) && id > 0 ? { id } : { status: status ?? { in: ["NEW", "CONFIRMED"] } },
      include: { items: true },
      orderBy: { id: "asc" },
      take: 60,
    }),
    getSettings(),
  ]);

  return (
    <div className="min-h-screen bg-white px-4 py-6 text-black print:p-0">
      <style>{`@media print{@page{size:A5;margin:8mm}body{background:#fff}.slip{break-after:page;border:none!important}.slip:last-child{break-after:auto}}`}</style>
      <div className="mx-auto mb-6 flex max-w-xl flex-wrap items-center justify-between gap-3 print:hidden">
        <p className="text-sm">{orders.length} slip{orders.length === 1 ? "" : "s"} ready. Pick &quot;Save as PDF&quot; or your printer.</p>
        <PrintButton label="Print" />
      </div>
      {orders.length === 0 && <p className="text-center text-sm">No orders to print.</p>}
      {orders.map((o) => {
        const cod = codAmount(o);
        const pieces = o.items.reduce((n, i) => n + i.qty, 0);
        return (
          <section key={o.id} className="slip mx-auto mb-8 max-w-xl border-2 border-black p-6">
            <header className="flex items-start justify-between gap-4 border-b-2 border-black pb-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-word-dark.png" alt="QVORZ" className="h-7 w-auto" />
              <div className="text-right">
                <p className="text-2xl font-bold tabular-nums">#{o.id + 1000}</p>
                <p className="text-xs">{fmtDate(o.createdAt)}</p>
              </div>
            </header>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest">Deliver to</p>
                <p className="mt-1 text-lg font-bold">{o.name}</p>
                <p className="text-sm">{o.address}</p>
                <p className="text-base font-bold">{o.city}</p>
                <p className="mt-1 text-lg font-bold tabular-nums">{o.phone}</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest">From</p>
                <p className="mt-1 whitespace-pre-line text-sm">{s["slip.from"]}</p>
              </div>
            </div>

            <div className={`mt-4 border-2 border-black p-3 text-center ${cod > 0 ? "bg-black text-white" : ""}`}>
              {cod > 0 ? (
                <>
                  <p className="text-[11px] font-bold uppercase tracking-widest">Cash on delivery. Collect</p>
                  <p className="text-3xl font-bold tabular-nums">{money(cod)}</p>
                </>
              ) : (
                <p className="text-lg font-bold">PAID. Do not collect cash.</p>
              )}
            </div>

            <table className="mt-4 w-full text-sm">
              <thead><tr className="border-b border-black text-left text-[11px] uppercase tracking-widest"><th className="py-1">Item</th><th className="py-1 text-right">Qty</th><th className="py-1 text-right">Price</th></tr></thead>
              <tbody>
                {o.items.map((i) => (
                  <tr key={i.id} className="border-b border-black/20"><td className="py-1">{i.name} {i.size && <span className="text-xs">({i.size})</span>}</td><td className="py-1 text-right tabular-nums">{i.qty}</td><td className="py-1 text-right tabular-nums">{money(i.price * i.qty)}</td></tr>
                ))}
              </tbody>
              <tfoot className="text-sm">
                <tr><td className="pt-2" colSpan={2}>Delivery</td><td className="pt-2 text-right tabular-nums">{money(o.delivery)}</td></tr>
                <tr className="font-bold"><td colSpan={2}>Total ({pieces} piece{pieces === 1 ? "" : "s"})</td><td className="text-right tabular-nums">{money(o.total)}</td></tr>
              </tfoot>
            </table>

            <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs">
              <span>Payment: {methodLabel(o.paymentMethod)} ({o.paymentStatus.toLowerCase()}){o.paymentRef && ` · Ref ${o.paymentRef}`}</span>
              {(o.courier || o.trackingId) && <span>{o.courier} {o.trackingId && `· ${o.trackingId}`}</span>}
            </div>
            {o.notes && <p className="mt-2 border-l-4 border-black pl-2 text-xs">Customer note: {o.notes}</p>}
            <p className="mt-4 text-center text-[11px]">{s["slip.note"]}</p>
          </section>
        );
      })}
    </div>
  );
}
