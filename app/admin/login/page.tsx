"use client";

import { useState } from "react";

export default function AdminLogin() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user: fd.get("user"), pass: fd.get("pass") }),
    });
    if (res.ok) {
      window.location.href = "/admin";
    } else {
      const d = await res.json().catch(() => ({}));
      setError(d.error || "Login failed");
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-ink px-5">
      <form onSubmit={submit} className="w-full max-w-sm bg-paper p-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-full-dark.png" alt="QVORZ" className="mx-auto h-28 w-auto" />
        <p className="mt-4 text-center text-[11px] font-semibold uppercase tracking-[0.25em] text-clay">Admin</p>
        <div className="mt-6 space-y-5">
          <div>
            <label className="label" htmlFor="user">Username</label>
            <input id="user" name="user" autoComplete="username" required className="field" />
          </div>
          <div>
            <label className="label" htmlFor="pass">Password</label>
            <input id="pass" name="pass" type="password" autoComplete="current-password" required className="field" />
          </div>
        </div>
        {error && <p role="alert" className="mt-4 text-sm font-semibold text-red-700">{error}</p>}
        <button disabled={busy} className="btn mt-7 w-full py-3.5">{busy ? "Checking…" : "Log in"}</button>
      </form>
    </div>
  );
}
