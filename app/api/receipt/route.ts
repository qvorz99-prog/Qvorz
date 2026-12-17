import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { put } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { isWallet } from "@/lib/pay";
import { notify } from "@/lib/notify";
import { allow, clientIp } from "@/lib/ratelimit";
import { randomName, readImage } from "@/lib/upload";

export const runtime = "nodejs";

// A customer uploads a new receipt for an existing order (for example after a rejected one).
// The order is found by its long random token, so other people's orders cannot be guessed.
export async function POST(req: Request) {
  if (!(await allow(`receipt:${clientIp(headers())}`, 15, 60 * 60 * 1000))) {
    return NextResponse.json({ error: "Too many uploads. Please try again later." }, { status: 429 });
  }
  const fd = await req.formData().catch(() => null);
  const token = String(fd?.get("token") ?? "").slice(0, 60);
  const file = fd?.get("receipt");
  if (!token || !(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Please choose a receipt image." }, { status: 400 });
  }
  const img = await readImage(file, 4 * 1024 * 1024);
  if ("error" in img) return NextResponse.json({ error: img.error }, { status: 400 });
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ error: "Receipt upload is not set up yet." }, { status: 500 });
  }
  const order = await prisma.order.findUnique({ where: { token } });
  if (!order || !isWallet(order.paymentMethod) || order.paymentStatus === "PAID" || order.status === "CANCELLED") {
    return NextResponse.json({ error: "This order can't take a receipt." }, { status: 400 });
  }
  const blob = await put(randomName("receipts", img.ext), img.buf, { access: "public", contentType: img.mime, addRandomSuffix: false });
  await prisma.order.update({ where: { id: order.id }, data: { receiptUrl: blob.url, paymentStatus: "PENDING" } });
  await notify({ kind: "RECEIPT", title: `Receipt uploaded for order #${order.id + 1000}`, body: "Check the amount and approve it", link: `/orders/${order.id}` });
  return NextResponse.json({ ok: true });
}
