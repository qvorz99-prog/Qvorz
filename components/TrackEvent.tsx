"use client";

import { useEffect } from "react";
import { track, type TrackEvent as Ev, type TrackItem } from "@/lib/track";

// Fires one ad-pixel event when the page opens. "Purchase" fires once per order.
export default function TrackEvent({ event, items, orderId }: { event: Ev; items: TrackItem[]; orderId?: string }) {
  useEffect(() => {
    if (event === "Purchase" && orderId) {
      try {
        const k = "qv-tracked-" + orderId;
        if (localStorage.getItem(k)) return;
        localStorage.setItem(k, "1");
      } catch {}
    }
    // pixels load after the page, so give them a moment
    const t = setTimeout(() => track(event, items, { orderId }), 1200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
