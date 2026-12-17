import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const nf = () => new Response("Not found", { status: 404 });

// Receipts are only shown to a logged-in admin, through this route. The raw file address is
// never sent to customers or put in any public page. Without a session this is a plain 404.
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  if (!(await isAdmin())) return nf();
  const id = Number(params.id);
  if (!Number.isInteger(id)) return nf();
  const o = await prisma.order.findUnique({ where: { id }, select: { receiptUrl: true } });
  if (!o?.receiptUrl) return nf();
  let u: URL;
  try { u = new URL(o.receiptUrl); } catch { return nf(); }
  if (u.protocol !== "https:" || !u.hostname.endsWith(".blob.vercel-storage.com")) return nf();
  const r = await fetch(u.toString(), { cache: "no-store" });
  if (!r.ok || !r.body) return nf();
  return new Response(r.body, {
    headers: {
      "content-type": r.headers.get("content-type") || "image/jpeg",
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
      "content-disposition": "inline",
      "x-robots-tag": "noindex",
    },
  });
}
