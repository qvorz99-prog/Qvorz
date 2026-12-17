import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { fmtDate, money } from "@/lib/format";
import { isWallet, methodLabel } from "@/lib/pay";
import ReceiptUploader from "@/components/ReceiptUploader";
import PlacedHero from "@/components/PlacedHero";
import TrackEvent from "@/components/TrackEvent";
import PrintButton from "@/components/PrintButton";
import ThemedImg from "@/components/ThemedImg";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your order", robots: { index: false } };

const STEPS = ["Order placed", "Confirmed", "Shipped", "Delivered"];
const STEP_INDEX: Record<string, number> = { NEW: 0, CONFIRMED: 1, SHIPPED: 2, DELIVERED: 3 };

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: { token: string };
  searchParams: { placed?: string };
}) {
  const [order, s] = await Promise.all([
    prisma.order.findUnique({ where: { token: params.token }, include: { items: true } }),
    getSettings(),
  ]);
  if (!order) notFound();

  const placed = searchParams.placed === "1";
  const wallet = isWallet(order.paymentMethod);
  const cancelled = order.status === "CANCELLED";
  const paid = order.paymentStatus === "PAID";
  const rejected = wallet && order.paymentStatus === "FAILED";
  const checking = wallet && order.paymentStatus === "PENDING" && !!order.receiptUrl;
  const needReceipt = wallet && !paid && !cancelled && (!order.receiptUrl || rejected);
  const step = STEP_INDEX[order.status] ?? 0;
  const orderNo = order.id + 1000;
  const first = order.name.split(" ")[0];

  const heading = cancelled
    ? "Order cancelled."
    : rejected
    ? "We couldn't verify your payment."
    : checking
    ? "Order received. Checking your payment."
    : `Thank you, ${first}.`;

  const sub = cancelled
    ? "This order has been cancelled."
    : rejected
    ? "Please upload a clear screenshot of your payment receipt again, or contact us on WhatsApp."
    : checking
    ? "We received your payment receipt. We will confirm your order as soon as the payment is verified."
    : order.status === "DELIVERED"
    ? "Your parcel has been delivered. We hope you like it."
    : order.status === "SHIPPED"
    ? `Your parcel is on its way. Delivery usually takes ${s["delivery.eta"]}.`
    : order.status === "CONFIRMED" && !order.trackingId
    ? `Your order is confirmed and will be dispatched soon. We will update this page with the courier slip number. Delivery usually takes ${s["delivery.eta"]} after dispatch.`
    : wallet
    ? `Payment verified. We are packing your order. It will be dispatched soon. Delivery usually takes ${s["delivery.eta"]} after dispatch.`
    : `We will call or message you on ${order.phone} to confirm, then dispatch it. Please keep the cash ready. Delivery usually takes ${s["delivery.eta"]} after dispatch.`;

  const payLine = paid
    ? "Paid"
    : checking
    ? "Being verified"
    : rejected
    ? "Not verified"
    : order.paymentMethod === "COD"
    ? "Pay on delivery"
    : "Pending";

  return (
    <div className="mx-auto max-w-2xl px-5 pt-12 md:px-6">
      {placed && !cancelled ? (
        <PlacedHero name={first} orderNo={orderNo} />
      ) : (
        <div className="print:hidden">
          <p className="eyebrow">Order #{orderNo}</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">{heading}</h1>
        </div>
      )}
      <p className="mt-3 text-center text-ink/75 print:hidden md:text-left" style={placed ? { textAlign: "center" } : undefined}>{sub}</p>

      {needReceipt && (
        <div className="mt-6 rounded-md border-2 border-forest bg-bone p-5 print:hidden">
          <p className="text-sm">
            Amount to pay: <b>{money(order.total)}</b>
            {order.paymentMethod === "JAZZCASH" && s["pay.jazzcash.number"] && <> to JazzCash <b>{s["pay.jazzcash.number"]}</b></>}
            {order.paymentMethod === "EASYPAISA" && s["pay.easypaisa.number"] && <> to Easypaisa <b>{s["pay.easypaisa.number"]}</b></>}
          </p>
          <div className="mt-3"><ReceiptUploader token={order.token} label="Upload payment receipt" /></div>
        </div>
      )}

      {!cancelled && !rejected && (
        <ol className="mt-8 grid grid-cols-4 gap-2 text-center text-xs font-semibold print:hidden">
          {STEPS.map((label, i) => (
            <li key={label}>
              <div className={`mx-auto grid h-8 w-8 place-items-center rounded-full transition ${i <= step ? "bg-forest text-paper" : "bg-bone text-clay"}`}>
                {i <= step ? "✓" : i + 1}
              </div>
              <span className={`mt-1.5 block ${i <= step ? "text-ink" : "text-clay"}`}>{label}</span>
            </li>
          ))}
        </ol>
      )}

      {!order.trackingId && ["CONFIRMED"].includes(order.status) && !cancelled && (
        <div className="mt-6 rounded-md border border-ink/15 bg-card p-5 print:hidden">
          <h2 className="label">Courier tracking</h2>
          <p>Soon will be dispatched. The courier slip number will appear here.</p>
        </div>
      )}

      {placed && !cancelled && (
        <TrackEvent event="Purchase" orderId={order.token} items={order.items.map((i) => ({ id: i.productId ?? String(i.id), name: i.name, price: i.price, qty: i.qty }))} />
      )}

      {(order.courier || order.trackingId) && !cancelled && (
        <div className="mt-6 rounded-md border border-ink/15 bg-card p-5 print:hidden">
          <h2 className="label">Courier tracking</h2>
          {order.courier && <p>Courier: <b>{order.courier}</b></p>}
          {order.trackingId && <p>Tracking ID: <b className="tabular-nums">{order.trackingId}</b></p>}
          <p className="mt-2 text-xs text-clay">Enter this tracking ID on the courier&apos;s website or app to see where your parcel is.</p>
        </div>
      )}

      {/* RECEIPT: proof that the order was placed */}
      <section
        aria-label="Order receipt"
        className="mx-auto mt-10 max-w-md animate-printOut border border-ink/20 bg-card px-6 py-7 shadow-xl print:mt-0 print:animate-none print:shadow-none"
        style={placed ? { animationDelay: "1.1s" } : undefined}
      >
        <div className="text-center">
          <ThemedImg light="/logo-word-dark.png" dark="/logo-word-light.png" alt="QVORZ" className="mx-auto h-6 w-auto" />
          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.25em] text-clay">Order receipt</p>
        </div>

        <div className="mt-5 border-y border-dashed border-ink/30 py-4 text-sm">
          <div className="flex justify-between gap-4"><span className="text-clay">Order number</span><b>#{orderNo}</b></div>
          <div className="mt-1 flex justify-between gap-4"><span className="text-clay">Placed on</span><span>{fmtDate(order.createdAt)}</span></div>
          <div className="mt-1 flex justify-between gap-4"><span className="text-clay">Reference</span><span className="tabular-nums">{order.token.slice(0, 8).toUpperCase()}</span></div>
          <div className="mt-1 flex justify-between gap-4"><span className="text-clay">Status</span><b>{cancelled ? "Cancelled" : order.status === "NEW" ? "Order placed" : order.status.charAt(0) + order.status.slice(1).toLowerCase()}</b></div>
        </div>

        <ul className="divide-y divide-dashed divide-ink/20 text-sm">
          {order.items.map((i) => (
            <li key={i.id} className="flex items-baseline justify-between gap-4 py-3">
              <span>
                {i.name}
                <span className="ml-2 text-xs uppercase tracking-widest text-clay">{i.size} × {i.qty}</span>
              </span>
              <span className="tabular-nums">{money(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>

        <dl className="space-y-1.5 border-t border-dashed border-ink/30 pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{money(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd className="tabular-nums">{money(order.delivery)}</dd></div>
          <div className="flex justify-between text-lg font-semibold"><dt>Total</dt><dd className="tabular-nums">{money(order.total)}</dd></div>
        </dl>

        <div className="mt-5 grid gap-4 border-t border-dashed border-ink/30 pt-4 text-sm sm:grid-cols-2">
          <div><h2 className="label">Ship to</h2><p>{order.name}<br />{order.phone}<br />{order.address}, {order.city}</p></div>
          <div><h2 className="label">Payment</h2><p>{methodLabel(order.paymentMethod)}<br />{payLine}</p></div>
        </div>

        <p className="mt-6 border-t border-dashed border-ink/30 pt-4 text-center text-xs leading-relaxed text-clay">
          This receipt confirms that {order.name} placed this order with QVORZ. Keep it as proof of your order.
        </p>
      </section>

      <div className="mt-8 flex flex-wrap justify-center gap-3 print:hidden">
        <PrintButton />
        <Link href="/track" className="btn-ghost">Track another order</Link>
        <Link href="/" className="btn">Back to the shop</Link>
      </div>
    </div>
  );
}
