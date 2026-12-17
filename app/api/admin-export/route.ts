import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/admin";
import { ORDER_STATUSES, codAmount } from "@/lib/orders";
import { methodLabel } from "@/lib/pay";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Spreadsheet of orders for bulk upload on a courier's portal. Plain 404 unless logged in as admin.
const cell = (v: unknown) => {
  let t = String(v ?? "").replace(/\r?\n/g, " ");
  if (/^[=+\-@\t]/.test(t)) t = "'" + t; // stop spreadsheet formula injection
  return `"${t.replace(/"/g, '""')}"`;
};

export async function GET(req: Request) {
  if (!(await isAdmin())) return new Response("Not found", { status: 404 });
  const q = new URL(req.url).searchParams.get("status") || "";
  const status = (ORDER_STATUSES as readonly string[]).includes(q) ? q : undefined;
  const orders = await prisma.order.findMany({
    where: status ? { status } : undefined,
    include: { items: true },
    orderBy: { id: "asc" },
    take: 5000,
  });
  const head = ["Order No", "Date", "Customer", "Phone", "Email", "Address", "City", "Items", "Pieces", "Order total", "COD amount to collect", "Payment method", "Payment status", "Order status", "Courier", "Tracking ID", "Notes"];
  const lines = [head.map(cell).join(",")];
  for (const o of orders) {
    lines.push([
      o.id + 1000,
      o.createdAt.toISOString().slice(0, 10),
      o.name, o.phone, o.email, o.address, o.city,
      o.items.map((i) => `${i.name}${i.size ? " " + i.size : ""} x${i.qty}`).join("; "),
      o.items.reduce((n, i) => n + i.qty, 0),
      o.total, codAmount(o), methodLabel(o.paymentMethod), o.paymentStatus, o.status, o.courier, o.trackingId, o.notes,
    ].map(cell).join(","));
  }
  return new Response("\uFEFF" + lines.join("\r\n"), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="qvorz-orders-${new Date().toISOString().slice(0, 10)}.csv"`,
      "cache-control": "no-store",
    },
  });
}
