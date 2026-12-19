import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { fmtDate, money } from "@/lib/format";
import { ORDER_STATUSES, codAmount } from "@/lib/orders";
import { methodLabel } from "@/lib/pay";
import { getSettings } from "@/lib/settings";
import PrintButton from "@/components/PrintButton";
import Link from "next/link";
import { adminHref } from "@/lib/adminpath";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

// Packing slip / courier slip. ?id=5 prints one order, ?status=CONFIRMED prints every order in that status.
export default async function PrintSlips({ searchParams }: { searchParams: { id?: string; status?: string; size?: string } }) {
  await requireAdmin();
  const size = searchParams.size === "a5" ? "a5" : searchParams.size === "58" ? "58" : "80";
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
      <style>{size === "a5"
        ? `@media print{@page{size:A5;margin:8mm}body{background:#fff}.slip{break-after:page;border:none!important}.slip:last-child{break-after:auto}}`
        : `@media print{@page{margin:2mm}body{background:#fff}.slip{break-after:page}.slip:last-child{break-after:auto}}`}</style>
      <div className="mx-auto mb-6 flex max-w-xl flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex flex-wrap gap-2 text-sm">
          {([["80", "Receipt 80 mm"], ["58", "Receipt 58 mm"], ["a5", "A5 page"]] as const).map(([k, l]) => {
            const q = searchParams.id ? `id=${searchParams.id}` : searchParams.status ? `status=${searchParams.status}` : "";
            return (
              <Link key={k} replace href={adminHref(`/print?${q}${q ? "&" : ""}size=${k}`)} className={`px-3 py-1.5 font-semibold ${size === k ? "bg-black text-white" : "border-2 border-black"}`}>{l}</Link>
            );
          })}
        </div>
        <PrintButton label="Print" />
        <p className="w-full text-xs">{orders.length} slip{orders.length === 1 ? "" : "s"}. In the print window choose your receipt printer, set margins to None and scale to 100%. No printer? Choose Save as PDF.</p>
      </div>
      {orders.length === 0 && <p className="text-center text-sm">No orders to print.</p>}
      {orders.map((o) => {
        const cod = codAmount(o);
        const pieces = o.items.reduce((n, i) => n + i.qty, 0);
        if (size !== "a5") {
          const w = size === "58" ? "54mm" : "76mm";
          const host = SITE_URL.replace(/^https?:\/\//, "");
          return (
            <section key={o.id} className="slip mx-auto mb-8 bg-white text-black print:mb-0" style={{ width: w, fontSize: size === "58" ? 10 : 11.5, lineHeight: 1.35 }}>
              <div className="py-1 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo-word-dark.png" alt="QVORZ" className="mx-auto h-6 w-auto" />
                <p className="mt-1 text-[0.85em]">{host}{s["contact.whatsapp"] ? ` | WA ${s["contact.whatsapp"]}` : ""}</p>
              </div>
              <hr className="my-1 border-t border-dashed border-black" />
              <div className="flex justify-between font-bold"><span>Order #{o.id + 1000}</span><span>{fmtDate(o.createdAt)}</span></div>
              <hr className="my-1 border-t border-dashed border-black" />
              <p className="font-bold">{o.name}</p>
              <p className="font-bold tabular-nums">{o.phone}</p>
              <p>{o.address}</p>
              <p className="font-bold">{o.city}</p>
              <hr className="my-1 border-t border-dashed border-black" />
              {o.items.map((i) => (
                <div key={i.id} className="flex justify-between gap-2">
                  <span>{i.qty} x {i.name}{i.size ? ` (${i.size})` : ""}</span>
                  <span className="tabular-nums">{money(i.price * i.qty)}</span>
                </div>
              ))}
              <hr className="my-1 border-t border-dashed border-black" />
              <div className="flex justify-between"><span>Delivery</span><span className="tabular-nums">{money(o.delivery)}</span></div>
              <div className="flex justify-between text-[1.15em] font-bold"><span>Total ({pieces})</span><span className="tabular-nums">{money(o.total)}</span></div>
              <hr className="my-1 border-t border-dashed border-black" />
              <p>Payment: {methodLabel(o.paymentMethod)} ({o.paymentStatus.toLowerCase()})</p>
              {o.paymentRef && <p>Ref: {o.paymentRef}</p>}
              <div className={`my-2 border-2 border-black py-1.5 text-center ${cod > 0 ? "bg-black text-white" : ""}`}>
                {cod > 0 ? (<><p className="text-[0.85em] font-bold uppercase">Cash on delivery. Collect</p><p className="text-[1.6em] font-bold tabular-nums">{money(cod)}</p></>) : (<p className="font-bold">PAID. Do not collect cash.</p>)}
              </div>
              {(o.courier || o.trackingId) && <p className="text-center">{o.courier} {o.trackingId && `| ${o.trackingId}`}</p>}
              {o.notes && <p className="mt-1">Note: {o.notes}</p>}
              <p className="mt-2 text-center text-[0.9em]">{s["slip.note"]}</p>
              <p className="pb-3 text-center text-[0.85em]">* * *</p>
            </section>
          );
        }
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
