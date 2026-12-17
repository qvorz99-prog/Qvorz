import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import type { Order } from "@prisma/client";
import { headers } from "next/headers";
import { put } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { DELIVERY, money } from "@/lib/format";
import { EMAIL_RE, domainCanReceiveMail } from "@/lib/email";
import { getSettings } from "@/lib/settings";
import { isWallet, methodLabel, wallets } from "@/lib/pay";
import { clean } from "@/lib/sanitize";
import { notify } from "@/lib/notify";
import { allow, clientIp } from "@/lib/ratelimit";
import { randomName, readImage } from "@/lib/upload";

export const runtime = "nodejs";

const MAX_RECEIPT = 4 * 1024 * 1024; // Vercel allows ~4.5 MB per request

function bad(error: string, field?: string, status = 400) {
  return NextResponse.json({ error, field }, { status });
}

export async function POST(req: Request) {
  const ip = clientIp(headers());
  if (!(await allow(`order:${ip}`, 10, 60 * 60 * 1000))) {
    return bad("Too many orders from this connection. Please try again later.", undefined, 429);
  }
  let body: any;
  let receipt: File | null = null;
  try {
    const fd = await req.formData();
    body = JSON.parse(String(fd.get("data") || "{}"));
    const f = fd.get("receipt");
    if (f instanceof File && f.size > 0) receipt = f;
  } catch {
    return bad("Invalid request");
  }

  const c = body?.customer ?? {};
  const name = clean(c.name, 100);
  const email = clean(c.email, 200).toLowerCase();
  const phone = clean(c.phone, 30);
  const address = clean(c.address, 300);
  const city = clean(c.city, 80);
  const notes = clean(c.notes, 500);
  const method: string = ["COD", "JAZZCASH", "EASYPAISA"].includes(body?.method) ? body.method : "COD";
  const paymentRef = clean(body?.paymentRef, 60);

  if (name.length < 2) return bad("Please enter your full name", "name");
  if (!EMAIL_RE.test(email)) return bad("Enter a valid email address", "email");
  if (phone.replace(/\D/g, "").length < 10) return bad("Enter a valid phone number", "phone");
  if (address.length < 8) return bad("Please enter your full address", "address");
  if (city.length < 2) return bad("Enter your city", "city");

  if (!(await domainCanReceiveMail(email.split("@")[1]))) {
    return bad("This email domain doesn't look real. Please check the spelling.", "email");
  }

  let img: Awaited<ReturnType<typeof readImage>> | null = null;
  if (isWallet(method)) {
    const s = await getSettings();
    if (!wallets(s).some((w) => w.id === method)) return bad("This payment method is not available right now.");
    if (!receipt) return bad("Please upload a screenshot of your payment receipt.", "receipt");
    const checked = await readImage(receipt, MAX_RECEIPT);
    if ("error" in checked) return bad(checked.error, "receipt");
    img = checked;
    if (!process.env.BLOB_READ_WRITE_TOKEN) return bad("Receipt upload is not set up yet. Please choose cash on delivery.", undefined, 500);
  }

  const reqItems: { id: string; qty: number }[] = Array.isArray(body?.items) ? body.items : [];
  if (reqItems.length === 0) return bad("Your cart is empty");

  // trust nothing from the browser except product id + quantity
  const wanted = new Map<string, number>();
  if (reqItems.length > 30) return bad("Invalid cart");
  for (const it of reqItems) {
    const qty = Math.floor(Number(it?.qty));
    if (!it?.id || typeof it.id !== "string" || !(qty > 0) || qty > 50) return bad("Invalid cart");
    wanted.set(it.id, (wanted.get(it.id) ?? 0) + qty);
  }

  const products = await prisma.product.findMany({ where: { id: { in: [...wanted.keys()] }, active: true } });
  if (products.length !== wanted.size) return bad("One of the products in your cart is no longer available.");

  const lines = products.map((p) => ({ p, qty: wanted.get(p.id)! }));
  for (const l of lines) {
    if (!l.p.inStock || l.p.stock < l.qty) {
      return bad(
        l.p.stock > 0 && l.p.inStock
          ? `Only ${l.p.stock} of ${l.p.name} left. Please reduce the quantity.`
          : `${l.p.name} is out of stock.`
      );
    }
  }

  const subtotal = lines.reduce((n, l) => n + l.p.price * l.qty, 0);
  const total = subtotal + DELIVERY;

  let receiptUrl = "";
  if (isWallet(method) && img && !("error" in img)) {
    try {
      const blob = await put(randomName("receipts", img.ext), img.buf, { access: "public", contentType: img.mime, addRandomSuffix: false });
      receiptUrl = blob.url;
    } catch (e) {
      console.error("Receipt upload failed:", e);
      return bad("Could not upload the receipt. Please try again.", undefined, 502);
    }
  }

  let order: Order;
  try {
    order = await prisma.$transaction(async (tx) => {
      for (const l of lines) {
        const r = await tx.product.updateMany({
          where: { id: l.p.id, inStock: true, active: true, stock: { gte: l.qty } },
          data: { stock: { decrement: l.qty } },
        });
        if (r.count === 0) throw new Error(`STOCK:${l.p.name}`);
      }
      return tx.order.create({
        data: {
          name, email, phone, address, city, notes,
          paymentMethod: method,
          paymentRef, receiptUrl,
          subtotal, delivery: DELIVERY, total,
          items: {
            create: lines.map((l) => ({
              productId: l.p.id, name: l.p.name, size: l.p.size, price: l.p.price, qty: l.qty,
            })),
          },
        },
      });
    });
  } catch (e) {
    const m = e instanceof Error ? e.message : "";
    if (m.startsWith("STOCK:")) return bad(`${m.slice(6)} just went out of stock.`);
    console.error(e);
    return bad("Could not place the order. Please try again.", undefined, 500);
  }

  revalidatePath("/", "layout"); // stock changed
  await notify({
    kind: "ORDER",
    title: `New order #${order.id + 1000}`,
    body: `${name}, ${city} · ${money(total)} · ${methodLabel(method)}${receiptUrl ? " · receipt attached" : ""}`,
    link: `/orders/${order.id}`,
  });
  const low = await prisma.product.findMany({ where: { id: { in: lines.map((l) => l.p.id) }, stock: { lte: 3 } }, select: { name: true, stock: true } });
  for (const p of low) await notify({ kind: "STOCK", title: `Low stock: ${p.name}`, body: p.stock === 0 ? "Sold out" : `Only ${p.stock} left`, link: "/products" });
  return NextResponse.json({ url: `/order/${order.token}?placed=1` });
}
