import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { adminHref } from "@/lib/adminpath";
import { fmtDate } from "@/lib/format";
import { getVapid } from "@/lib/vapid";
import EnableAlerts from "@/components/admin/EnableAlerts";
import { markAllRead } from "../../notify-actions";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  await requireAdmin();
  const vapid = await getVapid().catch(() => ({ pub: "", priv: "" }));
  const list = await prisma.notification.findMany({ orderBy: { id: "desc" }, take: 100 });
  const unread = list.filter((n) => !n.read).length;
  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-4xl">Notifications</h1>
        {unread > 0 && <form action={markAllRead}><button className="btn-ghost">Mark all read ({unread})</button></form>}
      </div>
      <div className="mt-5 border-2 border-ink p-4">
        <p className="label">Phone / computer alerts</p>
        <div className="mt-2"><EnableAlerts vapidKey={vapid.pub} /></div>
      </div>
      <ul className="mt-6 divide-y divide-ink/15 border-2 border-ink">
        {list.length === 0 && <li className="px-5 py-10 text-center text-sm text-clay">No notifications yet.</li>}
        {list.map((n) => (
          <li key={n.id}>
            <Link href={adminHref(n.link || "/notifications")} className={`flex flex-wrap items-baseline justify-between gap-2 px-5 py-4 hover:bg-bone/60 ${n.read ? "" : "bg-amber/10"}`}>
              <span><b className={n.read ? "font-semibold" : ""}>{n.title}</b>{n.body && <span className="block text-sm text-clay">{n.body}</span>}</span>
              <span className="text-xs text-clay">{fmtDate(n.createdAt)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
