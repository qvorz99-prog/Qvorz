"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/track";
import { useCart } from "./CartProvider";
import Bottle from "./Bottle";
import { DELIVERY, money } from "@/lib/format";
import { prepareReceipt } from "@/lib/clientImage";
import type { Wallet } from "@/lib/pay";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function CheckoutForm({
  wallets,
  note,
  payNote,
  eta,
}: {
  wallets: Wallet[];
  note: string;
  payNote: string;
  eta: string;
}) {
  const { items, subtotal, ready, setQty, remove, clear } = useCart();
  const [method, setMethod] = useState<string>("COD");
  const [receipt, setReceipt] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [fieldErr, setFieldErr] = useState<Record<string, string>>({});

  const started = useRef(false);
  useEffect(() => {
    if (ready && items.length > 0 && !started.current) {
      started.current = true;
      setTimeout(() => track("InitiateCheckout", items.map((i) => ({ id: i.id, name: i.name, price: i.price, qty: i.qty }))), 1200);
    }
  }, [ready, items]);

  const total = subtotal + DELIVERY;
  const wallet = wallets.find((w) => w.id === method);

  if (ready && items.length === 0) {
    return (
      <div className="mt-10 border-2 border-dashed border-ink/30 p-12 text-center">
        <Bottle className="mx-auto h-24 opacity-60" />
        <p className="mt-4 text-xl font-semibold">Your cart is empty.</p>
        <Link href="/#shop" className="btn mt-6">Browse the oils</Link>
      </div>
    );
  }

  async function pickReceipt(file: File | undefined) {
    setFieldErr((e) => ({ ...e, receipt: "" }));
    if (!file) return;
    try {
      const small = await prepareReceipt(file);
      setReceipt(small);
      setPreview(URL.createObjectURL(small));
    } catch (e) {
      setReceipt(null);
      setPreview("");
      setFieldErr((f) => ({ ...f, receipt: e instanceof Error ? e.message : "Could not read this image." }));
    }
  }

  async function copyNumber() {
    if (!wallet) return;
    try {
      await navigator.clipboard.writeText(wallet.number);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const fd = new FormData(e.currentTarget);
    const c = {
      name: String(fd.get("name") || "").trim(),
      email: String(fd.get("email") || "").trim(),
      phone: String(fd.get("phone") || "").trim(),
      address: String(fd.get("address") || "").trim(),
      city: String(fd.get("city") || "").trim(),
      notes: String(fd.get("notes") || "").trim(),
    };

    const errs: Record<string, string> = {};
    if (c.name.length < 2) errs.name = "Please enter your full name";
    if (!EMAIL_RE.test(c.email)) errs.email = "Enter a valid email address";
    if (c.phone.replace(/\D/g, "").length < 10) errs.phone = "Enter a valid phone number";
    if (c.address.length < 8) errs.address = "Please enter your full address";
    if (c.city.length < 2) errs.city = "Enter your city";
    if (wallet && !receipt) errs.receipt = "Please upload a screenshot of your payment receipt";
    setFieldErr(errs);
    if (Object.keys(errs).length) return;

    setBusy(true);
    try {
      const body = new FormData();
      body.set(
        "data",
        JSON.stringify({
          customer: c,
          method,
          paymentRef: String(fd.get("paymentRef") || ""),
          items: items.map((i) => ({ id: i.id, qty: i.qty })),
        })
      );
      if (wallet && receipt) body.set("receipt", receipt);

      const res = await fetch("/api/checkout", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) {
        if (data.field) setFieldErr({ [data.field]: data.error });
        setError(data.error || "Something went wrong. Please try again.");
        setBusy(false);
        return;
      }
      clear();
      window.location.href = data.url;
    } catch {
      setError("Network problem. Please check your connection and try again.");
      setBusy(false);
    }
  }

  const err = (k: string) =>
    fieldErr[k] ? <p className="mt-1 text-xs font-semibold text-red-700">{fieldErr[k]}</p> : null;

  const options: [string, string, string][] = [
    ["COD", "Cash on delivery", "Pay in cash when the parcel reaches you."],
    ...wallets.map((w) => [w.id, w.label, `Send the money to our ${w.label} account and upload the receipt.`] as [string, string, string]),
  ];

  return (
    <form onSubmit={submit} noValidate className="mt-10 grid gap-12 pb-4 lg:grid-cols-12">
      <div className="space-y-10 lg:col-span-7">
        <fieldset className="space-y-5">
          <legend className="text-xl font-semibold">1. Contact</legend>
          <div>
            <label className="label" htmlFor="name">Full name</label>
            <input id="name" name="name" autoComplete="name" className="field" />
            {err("name")}
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" name="email" type="email" autoComplete="email" className="field" />
              {err("email")}
            </div>
            <div>
              <label className="label" htmlFor="phone">Phone / WhatsApp</label>
              <input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="03xx xxxxxxx" className="field" />
              {err("phone")}
            </div>
          </div>
        </fieldset>

        <fieldset className="space-y-5">
          <legend className="text-xl font-semibold">2. Delivery address</legend>
          <div>
            <label className="label" htmlFor="address">Address</label>
            <input id="address" name="address" autoComplete="street-address" placeholder="House, street, area" className="field" />
            {err("address")}
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="city">City</label>
              <input id="city" name="city" autoComplete="address-level2" className="field" />
              {err("city")}
            </div>
            <div>
              <label className="label" htmlFor="notes">Note (optional)</label>
              <input id="notes" name="notes" placeholder="Landmark, delivery timing…" className="field" />
            </div>
          </div>
          <p className="text-sm text-clay">Usually delivered in {eta}.</p>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="mb-2 text-xl font-semibold">3. Payment</legend>
          {options.map(([val, title, sub]) => (
            <label
              key={val}
              className={`flex cursor-pointer items-start gap-4 rounded-md border-2 p-4 transition ${
                method === val ? "border-forest bg-bone" : "border-ink/15 hover:border-ink/40"
              }`}
            >
              <input
                type="radio"
                name="method"
                value={val}
                checked={method === val}
                onChange={() => setMethod(val)}
                className="mt-1 h-4 w-4 accent-forest"
              />
              <span>
                <span className="block font-semibold">{title}</span>
                <span className="block text-sm text-clay">{sub}</span>
              </span>
            </label>
          ))}

          {wallet && (
            <div className="space-y-5 rounded-md border-2 border-forest bg-card p-5">
              <div>
                <p className="text-sm text-clay">Send <b className="text-ink">{money(total)}</b> to this {wallet.label} account:</p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <span className="text-2xl font-semibold tabular-nums tracking-wide">{wallet.number}</span>
                  <button type="button" onClick={copyNumber} className="rounded-full border border-ink/30 px-3 py-1 text-xs font-semibold hover:bg-bone">
                    {copied ? "Copied ✓" : "Copy"}
                  </button>
                </div>
                {wallet.name && <p className="mt-1 text-sm">Account name: <b>{wallet.name}</b></p>}
                {payNote && <p className="mt-2 text-xs text-clay">{payNote}</p>}
              </div>

              <div>
                <label className="label" htmlFor="paymentRef">Transaction ID (optional)</label>
                <input id="paymentRef" name="paymentRef" className="field" />
              </div>

              <div>
                <label className="label" htmlFor="receipt">Payment receipt (screenshot)</label>
                <input
                  id="receipt"
                  type="file"
                  accept="image/*"
                  onChange={(e) => pickReceipt(e.target.files?.[0])}
                  className="block w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-forest file:px-4 file:py-2 file:text-sm file:font-semibold file:text-paper"
                />
                {err("receipt")}
                {preview && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview} alt="Receipt preview" className="mt-3 max-h-48 rounded border border-ink/15" />
                )}
              </div>
            </div>
          )}
        </fieldset>
      </div>

      <aside className="lg:col-span-5">
        <div className="rounded-md border border-ink/15 bg-card p-5 lg:sticky lg:top-28">
          <h2 className="text-xl font-semibold">Your order</h2>
          <ul className="mt-4 divide-y divide-ink/10">
            {items.map((i) => (
              <li key={i.id} className="flex gap-3 py-3">
                <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded bg-bone">
                  {i.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={i.image} alt={`${i.name} hair oil`} className="h-full w-full object-cover" />
                  ) : (
                    <Bottle className="h-12" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold leading-tight">{i.name}</p>
                  <p className="text-xs text-clay">{i.size}</p>
                  <div className="mt-1.5 flex items-center gap-3 text-sm">
                    <button type="button" onClick={() => setQty(i.id, i.qty - 1)} className="h-6 w-6 rounded-full border border-ink/40" aria-label="Decrease">−</button>
                    <span className="tabular-nums">{i.qty}</span>
                    <button type="button" onClick={() => setQty(i.id, i.qty + 1)} disabled={i.qty >= i.max} className="h-6 w-6 rounded-full border border-ink/40 disabled:opacity-30" aria-label="Increase">+</button>
                    <button type="button" onClick={() => remove(i.id)} className="ml-1 text-xs text-clay underline underline-offset-4">Remove</button>
                  </div>
                </div>
                <span className="text-sm font-semibold tabular-nums">{money(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>

          <dl className="mt-3 space-y-2 border-t border-ink/15 pt-3 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{money(subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Delivery</dt><dd className="tabular-nums">{money(DELIVERY)}</dd></div>
            <div className="flex justify-between border-t border-ink/15 pt-3 text-xl font-semibold">
              <dt>Total</dt><dd className="tabular-nums">{money(total)}</dd>
            </div>
          </dl>

          {error && (
            <p role="alert" className="mt-4 border-l-4 border-red-700 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>
          )}

          <button type="submit" disabled={busy || items.length === 0} className="btn mt-5 w-full py-4 text-base">
            {busy ? "Please wait…" : "Place order"}
          </button>
          <p className="mt-3 text-xs text-clay">{note}</p>
        </div>
      </aside>
    </form>
  );
}
