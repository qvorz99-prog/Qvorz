import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { fmtDate, money } from "@/lib/format";
import { isWallet, methodLabel } from "@/lib/pay";
import ReceiptUploader from "@/components/ReceiptUploader";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your order", robots: { index: false } };

const STEPS = ["Order placed", "Confirmed", "Shipped", "Delivered"];
const STEP_INDEX: Record<string, number> = { NEW: 0, CONFIRMED: 1, SHIPPED: 2, DELIVERED: 3 };

export default async function OrderPage({ params }: { params: { token: string } }) {
  const [order, s] = await Promise.all([
    prisma.order.findUnique({ where: { token: params.token }, include: { items: true } }),
    getSettings(),
  ]);
  if (!order) notFound();

  const wallet = isWallet(order.paymentMethod);
  const cancelled = order.status === "CANCELLED";
  const paid = order.paymentStatus === "PAID";
  const rejected = wallet && order.paymentStatus === "FAILED";
  const checking = wallet && order.paymentStatus === "PENDING" && !!order.receiptUrl;
  const needReceipt = wallet && !paid && !cancelled && (!order.receiptUrl || rejected);
  const step = STEP_INDEX[order.status] ?? 0;

  const heading = cancelled
    ? "Order cancelled."
    : rejected
    ? "We couldn't verify your payment."
    : checking
    ? "Order received. Checking your payment."
    : `Thank you, ${order.name.split(" ")[0]}.`;

  const sub = cancelled
    ? "This order has been cancelled."
    : rejected
    ? "Please upload a clear screenshot of your payment receipt again, or contact us on WhatsApp."
    : checking
    ? "We received your receipt. We will confirm your order as soon as the payment is verified."
    : order.status === "DELIVERED"
    ? "Your parcel has been delivered. We hope you like it."
    : order.status === "SHIPPED"
    ? `Your parcel is on its way. Delivery usually takes ${s["delivery.eta"]}.`
    : wallet
    ? `Payment verified. We are packing your order. Delivery usually takes ${s["delivery.eta"]} after dispatch.`
    : `Your order is placed. We will call or message you on ${order.phone} to confirm, then dispatch it. Please keep the cash ready. Delivery usually takes ${s["delivery.eta"]} after dispatch.`;

  return (
    <div className="mx-auto max-w-2xl px-5 pt-12 md:px-6">
      <p className="eyebrow">Order #{order.id + 1000}</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">{heading}</h1>
      <p className="mt-3 text-ink/75">{sub}</p>

      {needReceipt && (
        <div className="mt-6 rounded-md border-2 border-forest bg-bone p-5">
          <p className="text-sm">
            Amount to pay: <b>{money(order.total)}</b>
            {order.paymentMethod === "JAZZCASH" && s["pay.jazzcash.number"] && <> to JazzCash <b>{s["pay.jazzcash.number"]}</b></>}
            {order.paymentMethod === "EASYPAISA" && s["pay.easypaisa.number"] && <> to Easypaisa <b>{s["pay.easypaisa.number"]}</b></>}
          </p>
          <div className="mt-3"><ReceiptUploader token={order.token} label="Upload receipt" /></div>
        </div>
      )}

      {!cancelled && !rejected && (
        <ol className="mt-8 grid grid-cols-4 gap-2 text-center text-xs font-semibold">
          {STEPS.map((label, i) => (
            <li key={label}>
              <div className={`mx-auto grid h-8 w-8 place-items-center rounded-full ${i <= step ? "bg-forest text-paper" : "bg-bone text-clay"}`}>
                {i <= step ? "✓" : i + 1}
              </div>
              <span className={`mt-1.5 block ${i <= step ? "text-ink" : "text-clay"}`}>{label}</span>
            </li>
          ))}
        </ol>
      )}

      {(order.courier || order.trackingId) && !cancelled && (
        <div className="mt-6 rounded-md border border-ink/15 bg-white p-5">
          <h2 className="label">Courier tracking</h2>
          {order.courier && <p>Courier: <b>{order.courier}</b></p>}
          {order.trackingId && <p>Tracking ID: <b className="tabular-nums">{order.trackingId}</b></p>}
          <p className="mt-2 text-xs text-clay">Enter this tracking ID on the courier&apos;s website or app to see where your parcel is.</p>
        </div>
      )}

      <div className="mt-8 rounded-md border border-ink/15 bg-white">
        <ul className="divide-y divide-ink/10 px-5">
          {order.items.map((i) => (
            <li key={i.id} className="flex items-baseline justify-between gap-4 py-3">
              <span>
                <span className="font-medium">{i.name}</span>
                <span className="ml-2 text-xs uppercase tracking-widest text-clay">{i.size} × {i.qty}</span>
              </span>
              <span className="tabular-nums">{money(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-1.5 border-t border-ink/15 bg-bone/60 px-5 py-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{money(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd className="tabular-nums">{money(order.delivery)}</dd></div>
          <div className="flex justify-between text-lg font-semibold"><dt>Total</dt><dd className="tabular-nums">{money(order.total)}</dd></div>
        </dl>
      </div>

      <div className="mt-6 grid gap-5 text-sm sm:grid-cols-3">
        <div><h2 className="label">Ship to</h2><p>{order.name}<br />{order.address}<br />{order.city}</p></div>
        <div><h2 className="label">Payment</h2><p>{methodLabel(order.paymentMethod)}<br />{paid ? "Paid" : checking ? "Being verified" : rejected ? "Not verified" : order.paymentMethod === "COD" ? "Pay on delivery" : "Pending"}</p></div>
        <div><h2 className="label">Placed</h2><p>{fmtDate(order.createdAt)}</p></div>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/" className="btn">Back to the shop</Link>
        <Link href="/track" className="btn-ghost">Track another order</Link>
      </div>
    </div>
  );
}
