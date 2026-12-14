"use client";

import { useState } from "react";

export default function InquiryForm({ kind }: { kind: "RESELLER" | "CONTACT" }) {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [fieldErr, setFieldErr] = useState<Record<string, string>>({});
  const reseller = kind === "RESELLER";

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setFieldErr({});
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...Object.fromEntries(fd.entries()), kind }),
    }).catch(() => null);
    setBusy(false);
    if (!res) return setError("Network problem. Please try again.");
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (data.field) setFieldErr({ [data.field]: data.error });
      return setError(data.error || "Something went wrong. Please try again.");
    }
    setDone(true);
  }

  if (done) {
    return (
      <div role="status" className="rounded-md border-2 border-forest bg-bone p-6">
        <p className="text-lg font-semibold">Thank you.</p>
        <p className="mt-1 text-sm text-ink/75">
          {reseller ? "We received your request and will email you soon." : "We received your message and will reply by email."}
        </p>
      </div>
    );
  }

  const err = (k: string) => (fieldErr[k] ? <p className="mt-1 text-xs font-semibold text-red-700">{fieldErr[k]}</p> : null);

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {/* bot trap: real visitors never see or fill this */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <div>
        <label className="label" htmlFor="q-name">Your name</label>
        <input id="q-name" name="name" autoComplete="name" className="field" />
        {err("name")}
      </div>
      <div>
        <label className="label" htmlFor="q-email">Email</label>
        <input id="q-email" name="email" type="email" autoComplete="email" className="field" />
        {err("email")}
      </div>
      {reseller && (
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="q-phone">Phone / WhatsApp (optional)</label>
            <input id="q-phone" name="phone" type="tel" autoComplete="tel" className="field" />
          </div>
          <div>
            <label className="label" htmlFor="q-city">City</label>
            <input id="q-city" name="city" autoComplete="address-level2" className="field" />
          </div>
        </div>
      )}
      <div>
        <label className="label" htmlFor="q-msg">{reseller ? "Tell us about your shop (optional)" : "Message"}</label>
        <textarea id="q-msg" name="message" rows={4} className="field resize-y" />
        {err("message")}
      </div>
      {error && !Object.keys(fieldErr).length && (
        <p role="alert" className="border-l-4 border-red-700 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>
      )}
      <button disabled={busy} className="btn w-full py-3.5">{busy ? "Sending…" : reseller ? "Send request" : "Send message"}</button>
    </form>
  );
}
