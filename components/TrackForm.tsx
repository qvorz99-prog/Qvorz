"use client";

import { useState } from "react";

export default function TrackForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (!String(fd.get("order") || "").trim() || !String(fd.get("phone") || "").trim()) {
      setError("Please enter your order number and phone number.");
      return;
    }
    setBusy(true);
    setError("");
    const res = await fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order: fd.get("order"), phone: fd.get("phone") }),
    }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    if (res?.ok && data.url) {
      window.location.href = data.url;
      return;
    }
    setError(data.error || "Network problem. Please try again.");
    setBusy(false);
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div>
        <label className="label" htmlFor="t-order">Order number</label>
        <input id="t-order" name="order" inputMode="numeric" placeholder="e.g. 1001" className="field" required />
      </div>
      <div>
        <label className="label" htmlFor="t-phone">Phone number used for the order</label>
        <input id="t-phone" name="phone" type="tel" placeholder="03xx xxxxxxx" className="field" required />
      </div>
      {error && <p role="alert" className="border-l-4 border-red-700 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
      <button disabled={busy} className="btn w-full py-3.5">{busy ? "Checking…" : "Track order"}</button>
    </form>
  );
}
