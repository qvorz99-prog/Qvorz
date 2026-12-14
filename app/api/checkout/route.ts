import { NextResponse } from "next/server";
import type { Order } from "@prisma/client";
import { put } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { DELIVERY } from "@/lib/format";
import { EMAIL_RE, domainCanReceiveMail } from "@/lib/email";
import { getSettings } from "@/lib/settings";
import { isWallet, wallets } from "@/lib/pay";

export const runtime = "nodejs";

const MAX_RECEIPT = 3.5 * 1024 * 1024;

function bad(error: string, field?: string, status = 400) {
  return NextResponse.json({ error, field }, { status });
}

export async function POST(req: Request) {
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
  const name = String(c.name ?? "").trim();
  const email = String(c.email ?? "").trim().toLowerCase();
  const phone = String(c.phone ?? "").trim();
  const address = String(c.address ?? "").trim();
  const city = String(c.city ?? "").trim();
  const notes = String(c.notes ?? "").trim().slice(0, 500);
  const method: string = ["COD", "JAZZCASH", "EASYPAISA"].includes(body?.method) ? body.method : "COD";
  const paymentRef = String(body?.paymentRef ?? "").trim().slice(0, 60);

  if (name.length < 2) return bad("Please enter your full name", "name");
  if (!EMAIL_RE.test(email)) return bad("Enter a valid email address", "email");
  if (phone.replace(/\D/g, "").length < 10) return bad("Enter a valid phone number", "phone");
  if (address.length < 8) return bad("Please enter your full address", "address");
  if (city.length < 2) return bad("Enter your city", "city");

  if (!(await domainCanReceiveMail(email.split("@")[1]))) {
    return bad("This email domain doesn't look real. Please check the spelling.", "email");
  }

  if (isWallet(method)) {
    const s = await getSettings();
    if (!wallets(s).some((w) => w.id === method)) return bad("This payment method is not available right now.");
    if (!receipt) return bad("Please upload a screenshot of your payment receipt.", "receipt");
    if (!receipt.type.startsWith("image/")) return bad("The receipt must be an image.", "receipt");
    if (receipt.size > MAX_RECEIPT) return bad("The receipt image is too large. Upload a screenshot instead.", "receipt");
    if (!process.env.BLOB_READ_WRITE_TOKEN) return bad("Receipt upload is not set up yet. Please choose cash on delivery.", undefined, 500);
  }

  const reqItems: { id: string; qty: number }[] = Array.isArray(body?.items) ? body.items : [];
  if (reqItems.length === 0) return bad("Your cart is empty");

  // trust nothing from the browser except product id + quantity
  const wanted = new Map<string, number>();
  for (const it of reqItems) {
    const qty = Math.floor(Number(it.qty));
    if (!it.id || !(qty > 0)) return bad("Invalid cart");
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
  if (isWallet(method) && receipt) {
    try {
      const blob = await put("receipts/receipt.jpg", receipt, { access: "public", addRandomSuffix: true });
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

  return NextResponse.json({ url: `/order/${order.token}` });
}
