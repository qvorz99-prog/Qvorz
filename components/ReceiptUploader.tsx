"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { prepareReceipt } from "@/lib/clientImage";

export default function ReceiptUploader({ token, label }: { token: string; label: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onPick(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const small = await prepareReceipt(file);
      const fd = new FormData();
      fd.set("token", token);
      fd.set("receipt", small);
      const res = await fetch("/api/receipt", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Upload failed. Please try again.");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed. Please try again.");
    }
    setBusy(false);
  }

  return (
    <div>
      <label className="btn cursor-pointer">
        {busy ? "Uploading…" : label}
        <input type="file" accept="image/*" disabled={busy} className="hidden" onChange={(e) => onPick(e.target.files?.[0])} />
      </label>
      {error && <p role="alert" className="mt-2 text-sm font-semibold text-red-700">{error}</p>}
    </div>
  );
}
