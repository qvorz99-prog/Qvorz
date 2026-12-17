import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import ResetForm from "@/components/admin/ResetForm";

export const dynamic = "force-dynamic";

export default async function ResetPage({ searchParams }: { searchParams: { done?: string } }) {
  await requireAdmin();
  const [orders, inquiries, alerts, products] = await Promise.all([
    prisma.order.count(), prisma.inquiry.count(), prisma.notification.count(), prisma.product.count(),
  ]);
  return (
    <div className="max-w-xl">
      <h1 className="font-display text-4xl">Reset test data</h1>
      <p className="mt-2 text-sm text-clay">
        Use this once testing is finished, before you go live. Products and site text are kept unless you tick them below. Stock used by test orders is put back.
      </p>
      {searchParams.done === "1" && <p role="status" className="mt-5 border-l-4 border-green-700 bg-green-50 px-4 py-3 text-sm font-semibold text-green-800">Done. The store is clean and the next order will be #1001.</p>}
      <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
        {[["Orders", orders], ["Messages", inquiries], ["Alerts", alerts], ["Products (kept)", products]].map(([k, v]) => (
          <div key={k as string} className="border-2 border-ink p-3"><dt className="label">{k}</dt><dd className="font-display text-2xl tabular-nums">{v}</dd></div>
        ))}
      </dl>
      <ResetForm />
    </div>
  );
}
