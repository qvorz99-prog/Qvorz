import Link from "next/link";
import { adminHref } from "@/lib/adminpath";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { fmtDate } from "@/lib/format";
import { deleteInquiry, toggleInquiry } from "../../actions";
import ConfirmButton from "@/components/admin/ConfirmButton";

export const dynamic = "force-dynamic";

export default async function Messages({ searchParams }: { searchParams: { kind?: string } }) {
  await requireAdmin();
  const kind = searchParams.kind === "RESELLER" || searchParams.kind === "CONTACT" ? searchParams.kind : undefined;
  const rows = await prisma.inquiry.findMany({ where: kind ? { kind } : undefined, orderBy: { id: "desc" } });
  const tabs: [string, string | undefined][] = [["All", undefined], ["Reseller requests", "RESELLER"], ["Contact messages", "CONTACT"]];

  return (
    <div className="max-w-4xl">
      <h1 className="text-4xl font-semibold">Messages</h1>
      <p className="mt-2 text-sm text-clay">Reseller requests and contact messages from the website. Reply from your own email.</p>

      <div className="mt-6 flex flex-wrap gap-2 text-xs font-bold">
        {tabs.map(([label, k]) => (
          <Link key={label} href={k ? adminHref(`/messages?kind=${k}`) : adminHref("/messages")}
            className={`rounded-full border-2 border-ink px-3.5 py-1.5 ${kind === k ? "bg-ink text-paper" : "hover:bg-bone"}`}>
            {label}
          </Link>
        ))}
      </div>

      <div className="mt-6 divide-y divide-ink/15 border-y border-ink/30">
        {rows.length === 0 && <p className="py-8 text-sm text-clay">No messages yet.</p>}
        {rows.map((r) => (
          <div key={r.id} className={`py-5 ${r.handled ? "opacity-60" : ""}`}>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-forest px-2.5 py-0.5 text-[11px] font-bold text-paper">{r.kind === "RESELLER" ? "RESELLER" : "CONTACT"}</span>
              <b>{r.name}</b>
              <a href={`mailto:${r.email}`} className="text-sm underline underline-offset-4">{r.email}</a>
              <span className="text-xs text-clay">{fmtDate(r.createdAt)}</span>
            </div>
            {(r.phone || r.city) && <p className="mt-1 text-sm text-clay">{[r.phone, r.city].filter(Boolean).join(" · ")}</p>}
            {r.message && <p className="mt-2 whitespace-pre-line text-sm">{r.message}</p>}
            <div className="mt-3 flex gap-5 text-sm font-semibold">
              <form action={toggleInquiry}>
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="handled" value={r.handled ? "0" : "1"} />
                <button className="underline underline-offset-4">{r.handled ? "Mark as new" : "Mark as done"}</button>
              </form>
              <form action={deleteInquiry}>
                <input type="hidden" name="id" value={r.id} />
                <ConfirmButton message="Delete this message?" className="text-red-700 underline underline-offset-4">Delete</ConfirmButton>
              </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
