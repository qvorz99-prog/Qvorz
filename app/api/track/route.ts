import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

// Order number + phone number -> link to the order page.
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const num = Number(String(b.order ?? "").replace(/\D/g, ""));
  const phone = String(b.phone ?? "").replace(/\D/g, "").slice(-10);
  const notFound = () => NextResponse.json({ error: "We couldn't find an order with those details." }, { status: 404 });
  if (!Number.isInteger(num) || num < 1001 || phone.length < 10) return notFound();

  const order = await prisma.order.findUnique({ where: { id: num - 1000 } });
  if (!order || order.phone.replace(/\D/g, "").slice(-10) !== phone) {
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return notFound();
  }
  return NextResponse.json({ url: `/order/${order.token}` });
}
