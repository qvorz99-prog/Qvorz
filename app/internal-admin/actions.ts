"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { del, put } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { adminHref } from "@/lib/adminpath";
import { slugify } from "@/lib/format";
import { summary } from "@/lib/variants";
import { randomName, readImage } from "@/lib/upload";
import { SETTING_DEFS } from "@/lib/settings";
import { ORDER_STATUSES, PAYMENT_STATUSES, cancelOrder } from "@/lib/orders";

const MAX_TOTAL = 4 * 1024 * 1024; // Vercel allows ~4.5 MB per request

function int(v: FormDataEntryValue | null, fallback = 0) {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? n : fallback;
}

export async function saveProduct(formData: FormData): Promise<void> {
  await requireAdmin();

  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();
  if (!name) throw new Error("Product name is required");

  let price = Math.max(0, int(formData.get("price")));
  const oldRaw = String(formData.get("oldPrice") || "").trim();
  let oldPrice = oldRaw ? Math.max(0, int(oldRaw)) : null;

  // sizes: rows v_label[], v_price[], v_old[], v_stock[], v_in[] (row index), v_id[] (existing ones)
  const vIds = formData.getAll("v_id").map(String);
  const vLabels = formData.getAll("v_label").map((x) => String(x).trim().slice(0, 40));
  const vPrices = formData.getAll("v_price");
  const vOlds = formData.getAll("v_old");
  const vStocks = formData.getAll("v_stock");
  const vIn = new Set(formData.getAll("v_in").map(String));
  const sizes = vLabels
    .map((label, i) => ({
      id: vIds[i] || "",
      label,
      price: Math.max(0, int(vPrices[i])),
      oldPrice: String(vOlds[i] || "").trim() ? Math.max(0, int(vOlds[i])) : null,
      stock: Math.max(0, int(vStocks[i])),
      inStock: vIn.has(String(i)),
      position: i,
    }))
    .filter((v) => v.label)
    .slice(0, 12);
  if (sizes.some((v) => v.price <= 0)) throw new Error("Every size needs a price");
  if (!sizes.length && price <= 0) throw new Error("Please enter a price");
  if (new Set(sizes.map((v) => v.label.toLowerCase())).size !== sizes.length) throw new Error("Two sizes have the same name");

  // photos: keep the ticked old ones + upload the new ones to Vercel Blob
  const keep = formData.getAll("keep").map(String).filter((u) => /^https?:\/\//.test(u));
  const files = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  const added: string[] = [];
  if (files.length) {
    if (!process.env.BLOB_READ_WRITE_TOKEN) throw new Error("Photo storage is not set up. Create a Blob store in Vercel and redeploy.");
    const total = files.reduce((n, f) => n + f.size, 0);
    if (total > MAX_TOTAL) throw new Error("Photos are larger than 4 MB in total (Vercel limit). Upload fewer or smaller photos at a time.");
    for (const f of files) {
      const img = await readImage(f, MAX_TOTAL);
      if ("error" in img) throw new Error(`"${f.name}": ${img.error}`);
      const blob = await put(randomName("products", img.ext), img.buf, { access: "public", contentType: img.mime, addRandomSuffix: false });
      added.push(blob.url);
    }
  }

  // unique slug
  const base = slugify(String(formData.get("slug") || "") || name) || "oil";
  let slug = base;
  for (let n = 2; ; n++) {
    const clash = await prisma.product.findUnique({ where: { slug } });
    if (!clash || clash.id === id) break;
    slug = `${base}-${n}`;
  }

  const sum = sizes.length ? summary(sizes) : null;
  if (sum) { price = sum.price; oldPrice = sum.oldPrice; }

  const data = {
    slug,
    name,
    tagline: String(formData.get("tagline") || "").trim(),
    about: String(formData.get("about") || "").trim(),
    description: String(formData.get("description") || "").trim(),
    seoTitle: String(formData.get("seoTitle") || "").trim().slice(0, 70),
    seoDescription: String(formData.get("seoDescription") || "").trim().slice(0, 170),
    size: sum ? sum.size : String(formData.get("size") || "").trim(),
    price,
    oldPrice,
    inStock: sum ? sum.inStock : formData.get("inStock") === "on",
    stock: sum ? sum.stock : Math.max(0, int(formData.get("stock"))),
    images: [...keep, ...added].join("\n"),
    active: formData.get("active") === "on",
    featured: formData.get("featured") === "on",
  };

  const saved = id ? await prisma.product.update({ where: { id }, data }) : await prisma.product.create({ data });

  // sync sizes: update the ones that exist, add new ones, delete the ones removed from the form
  const keepIds = sizes.map((v) => v.id).filter(Boolean);
  await prisma.variant.deleteMany({ where: { productId: saved.id, ...(keepIds.length ? { id: { notIn: keepIds } } : {}) } });
  for (const v of sizes) {
    const { id: vid, ...vd } = v;
    const owned = vid ? await prisma.variant.findFirst({ where: { id: vid, productId: saved.id }, select: { id: true } }) : null;
    if (owned) await prisma.variant.update({ where: { id: vid }, data: vd });
    else await prisma.variant.create({ data: { ...vd, productId: saved.id } });
  }

  revalidatePath("/", "layout");
  redirect(adminHref("/products"));
}

export async function deleteProduct(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  if (id) await prisma.product.delete({ where: { id } }).catch(() => {});
  revalidatePath("/", "layout");
  redirect(adminHref("/products"));
}

export async function updateOrder(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = int(formData.get("id"));
  const status = String(formData.get("status") || "");
  const paymentStatus = String(formData.get("paymentStatus") || "");
  const courier = String(formData.get("courier") || "").trim().slice(0, 60);
  const trackingId = String(formData.get("trackingId") || "").trim().slice(0, 80);

  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) redirect(adminHref("/orders"));
  // a cancelled order stays cancelled (its stock was already returned)
  if (order.status !== "CANCELLED") {
    if (!(ORDER_STATUSES as readonly string[]).includes(status)) throw new Error("Bad status");
    if (!(PAYMENT_STATUSES as readonly string[]).includes(paymentStatus)) throw new Error("Bad payment status");
    // a courier slip number means the parcel has gone out: New / Confirmed becomes Shipped by itself
    const next = trackingId && (status === "NEW" || status === "CONFIRMED") ? "SHIPPED" : status;
    await prisma.order.update({ where: { id }, data: { paymentStatus, courier, trackingId } });
    if (next === "CANCELLED") await cancelOrder(id);
    else await prisma.order.update({ where: { id }, data: { status: next } });
  }
  revalidatePath("/internal-admin", "layout");
  redirect(adminHref(`/orders/${id}`));
}

// Approve or reject a JazzCash / Easypaisa receipt.
export async function reviewPayment(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = int(formData.get("id"));
  const approve = formData.get("decision") === "approve";
  const order = await prisma.order.findUnique({ where: { id } });
  if (order && order.status !== "CANCELLED") {
    await prisma.order.update({
      where: { id },
      data: approve
        ? { paymentStatus: "PAID", status: order.status === "NEW" ? "CONFIRMED" : order.status }
        : { paymentStatus: "FAILED" },
    });
  }
  revalidatePath("/internal-admin", "layout");
  redirect(adminHref(`/orders/${id}`));
}

export async function saveSettings(formData: FormData): Promise<void> {
  await requireAdmin();
  await prisma.$transaction(
    SETTING_DEFS.map((d) => {
      const raw = String(formData.get(d.key) ?? "").replace(/\r\n/g, "\n");
      if (raw.trim() === "" || raw === d.value) {
        return prisma.setting.deleteMany({ where: { key: d.key } });
      }
      return prisma.setting.upsert({
        where: { key: d.key },
        create: { key: d.key, value: raw },
        update: { value: raw },
      });
    })
  );
  revalidatePath("/", "layout");
  redirect(adminHref("/settings?saved=1"));
}

export async function toggleInquiry(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = int(formData.get("id"));
  const handled = formData.get("handled") === "1";
  await prisma.inquiry.update({ where: { id }, data: { handled } }).catch(() => {});
  revalidatePath("/internal-admin", "layout");
  redirect(adminHref("/messages"));
}

export async function deleteInquiry(formData: FormData): Promise<void> {
  await requireAdmin();
  await prisma.inquiry.delete({ where: { id: int(formData.get("id")) } }).catch(() => {});
  revalidatePath("/internal-admin", "layout");
  redirect(adminHref("/messages"));
}

// Testing helper: wipes orders, messages and alerts and restarts order numbers at #1001.
// Stock from live (non-cancelled) test orders is put back. Products and site text stay unless ticked.
export async function resetTestData(formData: FormData): Promise<void> {
  await requireAdmin();
  if (String(formData.get("confirm") || "").trim().toUpperCase() !== "RESET") throw new Error("Type RESET to confirm");
  const wipeProducts = formData.get("products") === "on";
  const wipeText = formData.get("text") === "on";

  const orders = await prisma.order.findMany({ select: { receiptUrl: true } });
  const blobs = orders.map((o) => o.receiptUrl).filter(Boolean);
  if (wipeProducts) {
    const prods = await prisma.product.findMany({ select: { images: true } });
    for (const p of prods) blobs.push(...p.images.split("\n").filter((u) => u.includes(".blob.vercel-storage.com")));
  } else {
    const items = await prisma.orderItem.findMany({
      where: { productId: { not: null }, order: { status: { not: "CANCELLED" } } },
      select: { productId: true, variantId: true, qty: true },
    });
    const back = new Map<string, number>();
    const backV = new Map<string, number>();
    for (const i of items) {
      back.set(i.productId!, (back.get(i.productId!) ?? 0) + i.qty);
      if (i.variantId) backV.set(i.variantId, (backV.get(i.variantId) ?? 0) + i.qty);
    }
    for (const [id, qty] of back) await prisma.product.updateMany({ where: { id }, data: { stock: { increment: qty } } });
    for (const [id, qty] of backV) await prisma.variant.updateMany({ where: { id }, data: { stock: { increment: qty } } });
  }

  await prisma.$executeRawUnsafe('TRUNCATE TABLE "OrderItem", "Order", "Inquiry", "Notification", "RateLimit" RESTART IDENTITY CASCADE');
  if (wipeProducts) await prisma.product.deleteMany();
  if (wipeText) await prisma.setting.deleteMany({ where: { NOT: { key: { startsWith: "vapid." } } } });

  if (blobs.length && process.env.BLOB_READ_WRITE_TOKEN) {
    try { await del(blobs); } catch (e) { console.error("blob cleanup failed", e); }
  }
  revalidatePath("/", "layout");
  redirect(adminHref("/reset?done=1"));
}

// The Integrations page: only these keys can be changed from it, and IDs must look right.
const INTEGRATION_KEYS: Record<string, RegExp> = {
  "track.meta": /^\d{5,20}$/,
  "track.tiktok": /^[A-Za-z0-9]{8,32}$/,
  "track.ga4": /^G-[A-Z0-9]{4,20}$/,
  "track.gads": /^AW-\d{6,15}$/,
  "track.gads.label": /^[\w-]{4,40}$/,
  "pay.jazzcash.number": /^[0-9+\s-]{10,20}$/,
  "pay.jazzcash.name": /^[^<>]{2,60}$/,
  "pay.easypaisa.number": /^[0-9+\s-]{10,20}$/,
  "pay.easypaisa.name": /^[^<>]{2,60}$/,
  "contact.whatsapp": /^\d{10,15}$/,
};

export async function saveIntegrations(formData: FormData): Promise<void> {
  await requireAdmin();
  const bad: string[] = [];
  for (const [key, re] of Object.entries(INTEGRATION_KEYS)) {
    if (!formData.has(key)) continue;
    const v = String(formData.get(key) ?? "").trim();
    if (v === "") {
      await prisma.setting.deleteMany({ where: { key } });
    } else if (re.test(v)) {
      await prisma.setting.upsert({ where: { key }, create: { key, value: v }, update: { value: v } });
    } else {
      bad.push(key);
    }
  }
  revalidatePath("/", "layout");
  redirect(adminHref(bad.length ? `/integrations?bad=${encodeURIComponent(bad.join(","))}` : "/integrations?saved=1"));
}
