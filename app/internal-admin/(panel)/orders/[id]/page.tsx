import Link from "next/link";
import { adminHref } from "@/lib/adminpath";
import { requireAdmin } from "@/lib/admin";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { fmtDate, money } from "@/lib/format";
import { ORDER_STATUSES, PAYMENT_STATUSES, codAmount } from "@/lib/orders";
import { isWallet, methodLabel } from "@/lib/pay";
import { getSettings } from "@/lib/settings";
import { updateOrder, reviewPayment } from "../../../actions";
import ConfirmButton from "@/components/admin/ConfirmButton";

export const dynamic = "force-dynamic";

export default async function OrderAdmin({ params }: { params: { id: string } }) {
  await requireAdmin();
  const id = Number(params.id);
  if (!Number.isInteger(id)) notFound();
  const [o, s] = await Promise.all([
    prisma.order.findUnique({ where: { id }, include: { items: true } }),
    getSettings(),
  ]);
  if (!o) notFound();

  const digits = o.phone.replace(/\D/g, "");
  const wa = digits.startsWith("0") ? "92" + digits.slice(1) : digits; // Pakistani numbers: 03xx → 923xx
  const locked = o.status === "CANCELLED";
  const wallet = isWallet(o.paymentMethod);
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
  const lines = [
    `Assalam o Alaikum ${o.name.split(" ")[0]}, QVORZ order #${o.id + 1000} update: ${o.status}.`,
    o.courier ? `Courier: ${o.courier}` : "",
    o.trackingId ? `Tracking ID: ${o.trackingId}` : "",
    `Order details: ${site}/order/${o.token}`,
  ].filter(Boolean);
  const waUpdate = `https://wa.me/${wa}?text=${encodeURIComponent(lines.join("\n"))}`;

  return (
    <div className="max-w-3xl">
      <Link href={adminHref("/orders")} className="text-sm font-semibold text-clay hover:text-ink">← Orders</Link>
      <h1 className="mt-3 font-display text-4xl">Order #{o.id + 1000}</h1>
      <p className="text-sm text-clay">{fmtDate(o.createdAt)}</p>

      <div className="mt-8 grid gap-8 sm:grid-cols-2">
        <div>
          <h2 className="label">Customer</h2>
          <p className="font-semibold">{o.name}</p>
          <p className="text-sm">{o.address}, {o.city}</p>
          <p className="mt-2 text-sm">
            <a href={`tel:${o.phone}`} className="underline underline-offset-4">{o.phone}</a>
            {" · "}
            <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="underline underline-offset-4">WhatsApp</a>
          </p>
          <p className="text-sm"><a href={`mailto:${o.email}`} className="underline underline-offset-4">{o.email}</a></p>
          {o.notes && <p className="mt-3 border-l-4 border-amber pl-3 text-sm">{o.notes}</p>}
        </div>

        <form action={updateOrder} className="space-y-4 border-2 border-ink p-5">
          <input type="hidden" name="id" value={o.id} />
          <div>
            <label className="label" htmlFor="status">Order status</label>
            <select id="status" name="status" defaultValue={o.status} disabled={locked} className="field">
              {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="paymentStatus">
              Payment ({methodLabel(o.paymentMethod)})
            </label>
            <select id="paymentStatus" name="paymentStatus" defaultValue={o.paymentStatus} disabled={locked} className="field">
              {PAYMENT_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="courier">Courier</label>
            <input id="courier" name="courier" list="couriers" defaultValue={o.courier} disabled={locked} placeholder="e.g. PostEx" className="field" />
            <datalist id="couriers">
              {["TCS", "Leopards", "M&P", "PostEx", "Trax", "BlueEx", "Call Courier"].map((c) => <option key={c} value={c} />)}
            </datalist>
          </div>
          <div>
            <label className="label" htmlFor="trackingId">Courier slip / tracking ID</label>
            <input id="trackingId" name="trackingId" defaultValue={o.trackingId} disabled={locked} placeholder="From the courier slip" className="field" />
            <p className="mt-1 text-xs text-clay">Empty: the customer sees &quot;will be dispatched soon&quot;. Add the slip number and save: the order becomes Shipped automatically.</p>
          </div>
          {locked ? (
            <p className="text-xs text-clay">Cancelled orders can&apos;t be changed. Stock was returned.</p>
          ) : (
            <ConfirmButton message="Save these changes? (Cancelling an order puts its stock back.)" className="btn w-full">
              Save
            </ConfirmButton>
          )}
        </form>
      </div>

      {wallet && (
        <div className="mt-8 border-2 border-ink p-5">
          <h2 className="label">{methodLabel(o.paymentMethod)} payment</h2>
          <p className="text-sm">Amount expected: <b>{money(o.total)}</b>{o.paymentRef && <> · Transaction ID: <b>{o.paymentRef}</b></>}</p>
          {o.receiptUrl ? (
            <a href={`/api/admin-receipt/${o.id}`} target="_blank" rel="noreferrer" className="mt-3 block w-fit">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/api/admin-receipt/${o.id}`} alt="Payment receipt" className="max-h-80 border border-ink/20" />
              <span className="mt-1 block text-xs underline underline-offset-4">Open full size</span>
            </a>
          ) : (
            <p className="mt-3 text-sm text-clay">No receipt uploaded yet.</p>
          )}
          <p className="mt-3 text-sm">Status: <b>{o.paymentStatus}</b>. Check the amount and number in your JazzCash/Easypaisa app before approving.</p>
          {!locked && o.paymentStatus !== "PAID" && (
            <form action={reviewPayment} className="mt-3 flex flex-wrap gap-3">
              <input type="hidden" name="id" value={o.id} />
              <button name="decision" value="approve" className="btn">Approve payment</button>
              <button name="decision" value="reject" className="btn-ghost">Reject receipt</button>
            </form>
          )}
        </div>
      )}

      {!locked && (
        <p className="mt-6">
          <a href={waUpdate} target="_blank" rel="noreferrer" className="btn-ghost">Send update on WhatsApp</a>
          <Link href={adminHref(`/print?id=${o.id}&size=80`)} target="_blank" className="btn-ghost ml-3">Print slip</Link>
          <span className="ml-3 text-xs text-clay">Save courier and tracking ID first. Courier collects: <b>{money(codAmount(o))}</b></span>
        </p>
      )}

      <div className="mt-10 border-2 border-ink">
        <ul className="divide-y divide-ink/15 px-5">
          {o.items.map((i) => (
            <li key={i.id} className="flex justify-between gap-4 py-3">
              <span>{i.name} <span className="text-xs uppercase tracking-widest text-clay">{i.size} × {i.qty}</span></span>
              <span className="tabular-nums">{money(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-1 border-t-2 border-ink bg-bone/50 px-5 py-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{money(o.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd className="tabular-nums">{money(o.delivery)}</dd></div>
          <div className="flex justify-between font-display text-xl"><dt>Total</dt><dd className="tabular-nums">{money(o.total)}</dd></div>
        </dl>
      </div>
    </div>
  );
}
