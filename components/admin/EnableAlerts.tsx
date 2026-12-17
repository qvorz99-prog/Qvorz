"use client";

import { useEffect, useState } from "react";
import Modal from "@/components/ui/Modal";
import { savePushSub } from "@/app/internal-admin/notify-actions";

const KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || "";

function toKey(b64: string) {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

export default function EnableAlerts() {
  const [perm, setPerm] = useState<"unsupported" | "default" | "granted" | "denied">("default");
  const [push, setPush] = useState(false);
  const [ask, setAsk] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (typeof Notification === "undefined") { setPerm("unsupported"); return; }
    setPerm(Notification.permission);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.getRegistration("/").then((r) => r?.pushManager.getSubscription()).then((s) => setPush(!!s)).catch(() => {});
    }
  }, []);

  async function enable() {
    setAsk(false);
    setMsg("");
    try {
      const p = await Notification.requestPermission();
      setPerm(p);
      if (p !== "granted") return;
      if (KEY && "serviceWorker" in navigator && "PushManager" in window) {
        const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
        await navigator.serviceWorker.ready;
        const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toKey(KEY) }));
        await savePushSub(JSON.parse(JSON.stringify(sub)));
        setPush(true);
        setMsg("Done. This phone or computer will get alerts even when the admin is closed.");
      } else {
        setMsg("Alerts will show while the admin page is open. (Background alerts need the push keys in Vercel.)");
      }
    } catch (e) {
      console.error(e);
      setMsg("Could not turn alerts on. Try again, or check the browser's site settings.");
    }
  }

  if (perm === "unsupported") return <p className="text-xs text-clay">This browser cannot show notifications. On iPhone, add the site to the Home Screen first.</p>;
  if (perm === "denied") return <p className="text-xs text-red-700">Notifications are blocked for this site. Allow them in the browser&apos;s site settings, then reload.</p>;
  return (
    <div>
      {perm === "granted" ? (
        <p className="text-xs font-semibold text-green-700">Alerts are on{push ? " (works even when the admin is closed)" : " (while this page is open)"}.</p>
      ) : (
        <button type="button" className="btn !px-4 !py-2 text-sm" onClick={() => setAsk(true)}>Turn on alerts</button>
      )}
      {perm === "granted" && !push && KEY && (
        <button type="button" className="mt-2 text-xs underline underline-offset-4" onClick={enable}>Also enable alerts when the admin is closed</button>
      )}
      {msg && <p className="mt-2 text-xs text-clay">{msg}</p>}
      <Modal open={ask} onClose={() => setAsk(false)} title="Get an alert for every order?">
        <p className="text-sm text-ink/80">
          QVORZ will notify you the moment a new order, a payment receipt or a customer message arrives. Your browser will ask one last time; choose Allow.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className="btn-ghost" onClick={() => setAsk(false)}>Not now</button>
          <button type="button" data-autofocus className="btn" onClick={enable}>Continue</button>
        </div>
      </Modal>
    </div>
  );
}
