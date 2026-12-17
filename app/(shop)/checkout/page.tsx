import type { Metadata } from "next";
import CheckoutForm from "@/components/CheckoutForm";
import { getSettings } from "@/lib/settings";
import { wallets } from "@/lib/pay";

export const revalidate = 60; // cached for 60 s, refreshed when you save in admin
export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

export default async function CheckoutPage() {
  const s = await getSettings();
  return (
    <div className="mx-auto max-w-5xl px-5 pt-10 md:px-6">
      <h1 className="text-4xl font-semibold tracking-tight">Checkout</h1>
      <CheckoutForm wallets={wallets(s)} note={s["checkout.note"]} payNote={s["pay.note"]} eta={s["delivery.eta"]} />
    </div>
  );
}
