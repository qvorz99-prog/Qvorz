import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { isWallet } from "@/lib/pay";

export const runtime = "nodejs";

// A customer uploads a new receipt for an existing order (for example after a rejected one).
export async function POST(req: Request) {
  const fd = await req.formData().catch(() => null);
  const token = String(fd?.get("token") ?? "");
  const file = fd?.get("receipt");
  if (!token || !(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Please choose a receipt image." }, { status: 400 });
  }
  if (!file.type.startsWith("image/") || file.size > 3.5 * 1024 * 1024) {
    return NextResponse.json({ error: "Upload an image smaller than 3.5 MB." }, { status: 400 });
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ error: "Receipt upload is not set up yet." }, { status: 500 });
  }
  const order = await prisma.order.findUnique({ where: { token } });
  if (!order || !isWallet(order.paymentMethod) || order.paymentStatus === "PAID" || order.status === "CANCELLED") {
    return NextResponse.json({ error: "This order can't take a receipt." }, { status: 400 });
  }
  const blob = await put("receipts/receipt.jpg", file, { access: "public", addRandomSuffix: true });
  await prisma.order.update({ where: { id: order.id }, data: { receiptUrl: blob.url, paymentStatus: "PENDING" } });
  return NextResponse.json({ ok: true });
}
