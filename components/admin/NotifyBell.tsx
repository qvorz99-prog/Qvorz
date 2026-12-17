"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import EnableAlerts from "./EnableAlerts";
import { markAllRead } from "@/app/internal-admin/notify-actions";

type Item = { id: number; kind: string; title: string; body: string; link: string; read: boolean; at: string };

function beep() {
  try {
    const A = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new A();
    [880, 1175].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f; o.type = "sine"; o.connect(g); g.connect(ctx.destination);
      const t = ctx.currentTime + i * 0.18;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o.start(t); o.stop(t + 0.18);
    });
    setTimeout(() => ctx.close(), 800);
  } catch {}
}

export default function NotifyBell({ base, vapidKey }: { base: string; vapidKey: string }) {
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState<Item[]>([]);
  const [open, setOpen] = useState(false);
  const last = useRef<number | null>(null);
  const box = useRef<HTMLDivElement>(null);

  const poll = useCallback(async () => {
    try {
      const r = await fetch("/api/admin-notify", { cache: "no-store" });
      if (!r.ok) return;
      const d: { unread: number; latest: Item[] } = await r.json();
      setUnread(d.unread);
      setItems(d.latest);
      const newest = d.latest[0];
      if (last.current !== null && newest && newest.id > last.current && !newest.read) {
        beep();
        if (typeof Notification !== "undefined" && Notification.permission === "granted" && document.hidden) {
          const reg = "serviceWorker" in navigator ? await navigator.serviceWorker.getRegistration("/") : undefined;
          const sub = await reg?.pushManager.getSubscription();
          if (!sub) new Notification(newest.title, { body: newest.body, tag: "qv-" + newest.id });
        }
      }
      if (newest) last.current = Math.max(last.current ?? 0, newest.id);
      else if (last.current === null) last.current = 0;
    } catch {}
  }, []);

  useEffect(() => {
    poll();
    const t = setInterval(poll, 20000);
    const vis = () => { if (!document.hidden) poll(); };
    document.addEventListener("visibilitychange", vis);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", vis); };
  }, [poll]);

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Notifications, ${unread} unread`}
        className="relative grid h-9 w-9 place-items-center border border-paper/30 text-paper hover:border-amber"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M6 9a6 6 0 1 1 12 0c0 6 2 7 2 7H4s2-1 2-7" /><path d="M10 20a2 2 0 0 0 4 0" />
        </svg>
        {unread > 0 && (
          <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-[1.25rem] animate-bump place-items-center rounded-full bg-amber px-1 text-[11px] font-bold text-ink">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] border-2 border-ink bg-paper text-ink shadow-2xl animate-rise md:left-auto md:right-[-9rem]">
          <div className="flex items-center justify-between border-b border-ink/15 px-4 py-3">
            <b className="text-sm">Notifications</b>
            {unread > 0 && (
              <button
                type="button"
                className="text-xs underline underline-offset-4"
                onClick={async () => { await markAllRead(); setUnread(0); setItems((x) => x.map((i) => ({ ...i, read: true }))); }}
              >
                Mark all read
              </button>
            )}
          </div>
          <ul className="max-h-80 divide-y divide-ink/10 overflow-y-auto">
            {items.length === 0 && <li className="px-4 py-6 text-center text-sm text-clay">Nothing yet. New orders and messages show up here.</li>}
            {items.map((n) => (
              <li key={n.id}>
                <Link href={base + (n.link || "/notifications")} onClick={() => setOpen(false)} className={`block px-4 py-3 text-sm hover:bg-bone ${n.read ? "" : "bg-amber/10"}`}>
                  <span className={n.read ? "" : "font-bold"}>{n.title}</span>
                  {n.body && <span className="block text-xs text-clay">{n.body}</span>}
                  <span className="mt-0.5 block text-[11px] text-clay/80">{new Date(n.at).toLocaleString("en-PK", { timeZone: "Asia/Karachi", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="space-y-3 border-t border-ink/15 px-4 py-3">
            <EnableAlerts vapidKey={vapidKey} />
            <Link href={base + "/notifications"} onClick={() => setOpen(false)} className="block text-xs font-semibold underline underline-offset-4">All notifications</Link>
          </div>
        </div>
      )}
    </div>
  );
}
