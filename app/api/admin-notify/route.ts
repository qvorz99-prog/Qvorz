import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Polled by the admin bell. Plain 404 for anyone who is not logged in.
export async function GET() {
  if (!(await isAdmin())) return new Response("Not found", { status: 404 });
  const [unread, latest] = await Promise.all([
    prisma.notification.count({ where: { read: false } }),
    prisma.notification.findMany({ orderBy: { id: "desc" }, take: 8 }),
  ]);
  return Response.json(
    { unread, latest: latest.map((n) => ({ id: n.id, kind: n.kind, title: n.title, body: n.body, link: n.link, read: n.read, at: n.createdAt })) },
    { headers: { "cache-control": "no-store" } }
  );
}
