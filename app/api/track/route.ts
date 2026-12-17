import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { allow, clientIp } from "@/lib/ratelimit";

export const runtime = "nodejs";

// Order number + phone number -> link to the order page.
export async function POST(req: Request) {
  if (!(await allow(`track:${clientIp(headers())}`, 10, 10 * 60 * 1000))) {
    return NextResponse.json({ error: "Too many tries. Please wait a few minutes." }, { status: 429 });
  }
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
