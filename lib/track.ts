// Sends shop events to whichever ad pixels are switched on. Safe to call anywhere in the browser.
type W = Window & {
  fbq?: (...a: unknown[]) => void;
  ttq?: { track: (...a: unknown[]) => void };
  gtag?: (...a: unknown[]) => void;
  __qvAds?: string; // Google Ads "AW-ID/label" for purchases
};

export type TrackItem = { id: string; name: string; price: number; qty: number };
export type TrackEvent = "ViewContent" | "AddToCart" | "InitiateCheckout" | "Purchase";

const CUR = process.env.NEXT_PUBLIC_CURRENCY || "PKR";

export function track(ev: TrackEvent, items: TrackItem[], extra: { orderId?: string } = {}) {
  try {
    const w = window as W;
    const value = items.reduce((n, i) => n + i.price * i.qty, 0);
    const ids = items.map((i) => i.id);
    const num = items.reduce((n, i) => n + i.qty, 0);

    w.fbq?.("track", ev, {
      content_ids: ids, content_type: "product", content_name: items.map((i) => i.name).join(", ").slice(0, 100),
      contents: items.map((i) => ({ id: i.id, quantity: i.qty })), value, currency: CUR, num_items: num,
    });

    const tt = ev === "Purchase" ? "CompletePayment" : ev;
    w.ttq?.track(tt, {
      contents: items.map((i) => ({ content_id: i.id, content_type: "product", content_name: i.name, quantity: i.qty, price: i.price })),
      value, currency: CUR,
    });

    const ga = { ViewContent: "view_item", AddToCart: "add_to_cart", InitiateCheckout: "begin_checkout", Purchase: "purchase" }[ev];
    w.gtag?.("event", ga, {
      currency: CUR, value, transaction_id: extra.orderId,
      items: items.map((i) => ({ item_id: i.id, item_name: i.name, price: i.price, quantity: i.qty })),
    });
    if (ev === "Purchase" && w.__qvAds) {
      w.gtag?.("event", "conversion", { send_to: w.__qvAds, value, currency: CUR, transaction_id: extra.orderId });
    }
  } catch {}
}
