import webpush from "web-push";
import { prisma } from "./prisma";
import { adminHref } from "./adminpath";
import { getVapid } from "./vapid";

let ready: boolean | null = null;
async function pushReady() {
  if (ready !== null) return ready;
  try {
    const { pub, priv } = await getVapid();
    webpush.setVapidDetails(process.env.VAPID_SUBJECT || (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/^http:/, "https:") || "mailto:admin@example.com", pub, priv);
    ready = true;
  } catch (e) {
    console.error("VAPID setup failed", e);
    ready = false;
  }
  return ready;
}

export type Alert = { kind: "ORDER" | "INQUIRY" | "RECEIPT" | "STOCK"; title: string; body?: string; link?: string };

// Saves an alert for the admin bell and, when push is set up, pings every enrolled device.
// Never throws: a failed alert must not break an order.
export async function notify(n: Alert) {
  try {
    await prisma.notification.create({ data: { kind: n.kind, title: n.title.slice(0, 120), body: (n.body ?? "").slice(0, 300), link: n.link ?? "" } });
    if (!(await pushReady())) return;
    const subs = await prisma.pushSub.findMany();
    if (!subs.length) return;
    const payload = JSON.stringify({ title: n.title, body: n.body ?? "", url: adminHref(n.link || "/notifications"), tag: n.kind });
    await Promise.all(
      subs.map(async (s) => {
        try {
          await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 60 * 60 * 12 });
        } catch (e) {
          const code = (e as { statusCode?: number })?.statusCode;
          if (code === 404 || code === 410) await prisma.pushSub.delete({ where: { endpoint: s.endpoint } }).catch(() => {});
          else console.error("push failed", code);
        }
      })
    );
  } catch (e) {
    console.error("notify failed", e);
  }
}
