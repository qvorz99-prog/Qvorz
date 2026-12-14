"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import path from "path";
import { put } from "@vercel/blob";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { slugify } from "@/lib/format";
import { SETTING_DEFS } from "@/lib/settings";
import { ORDER_STATUSES, PAYMENT_STATUSES, cancelOrder } from "@/lib/orders";

const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"]);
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

  const price = Math.max(0, int(formData.get("price")));
  const oldRaw = String(formData.get("oldPrice") || "").trim();
  const oldPrice = oldRaw ? Math.max(0, int(oldRaw)) : null;

  // photos: keep the ticked old ones + upload the new ones to Vercel Blob
  const keep = formData.getAll("keep").map(String).filter((u) => /^https?:\/\//.test(u));
  const files = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  const added: string[] = [];
  if (files.length) {
    if (!process.env.BLOB_READ_WRITE_TOKEN) throw new Error("Photo storage is not set up. Create a Blob store in Vercel and redeploy.");
    const total = files.reduce((n, f) => n + f.size, 0);
    if (total > MAX_TOTAL) throw new Error("Photos are larger than 4 MB in total. Upload fewer or smaller photos at a time.");
    for (const f of files) {
      const ext = path.extname(f.name).toLowerCase();
      if (!IMAGE_EXT.has(ext)) throw new Error(`"${f.name}" is not an image (use jpg, png, webp, gif or avif)`);
      const blob = await put(`products/${slugify(name) || "oil"}${ext}`, f, { access: "public", addRandomSuffix: true });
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

  const data = {
    slug,
    name,
    tagline: String(formData.get("tagline") || "").trim(),
    about: String(formData.get("about") || "").trim(),
    description: String(formData.get("description") || "").trim(),
    size: String(formData.get("size") || "").trim(),
    price,
    oldPrice,
    inStock: formData.get("inStock") === "on",
    stock: Math.max(0, int(formData.get("stock"))),
    images: [...keep, ...added].join("\n"),
    active: formData.get("active") === "on",
    featured: formData.get("featured") === "on",
  };

  if (id) await prisma.product.update({ where: { id }, data });
  else await prisma.product.create({ data });

  revalidatePath("/", "layout");
  redirect("/admin/products");
}

export async function deleteProduct(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  if (id) await prisma.product.delete({ where: { id } }).catch(() => {});
  revalidatePath("/", "layout");
  redirect("/admin/products");
}

export async function updateOrder(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = int(formData.get("id"));
  const status = String(formData.get("status") || "");
  const paymentStatus = String(formData.get("paymentStatus") || "");
  const courier = String(formData.get("courier") || "").trim().slice(0, 60);
  const trackingId = String(formData.get("trackingId") || "").trim().slice(0, 80);

  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) redirect("/admin/orders");
  // a cancelled order stays cancelled (its stock was already returned)
  if (order.status !== "CANCELLED") {
    if (!(ORDER_STATUSES as readonly string[]).includes(status)) throw new Error("Bad status");
    if (!(PAYMENT_STATUSES as readonly string[]).includes(paymentStatus)) throw new Error("Bad payment status");
    await prisma.order.update({ where: { id }, data: { paymentStatus, courier, trackingId } });
    if (status === "CANCELLED") await cancelOrder(id);
    else await prisma.order.update({ where: { id }, data: { status } });
  }
  revalidatePath("/admin", "layout");
  redirect(`/admin/orders/${id}`);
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
  revalidatePath("/admin", "layout");
  redirect(`/admin/orders/${id}`);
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
  redirect("/admin/settings?saved=1");
}

export async function toggleInquiry(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = int(formData.get("id"));
  const handled = formData.get("handled") === "1";
  await prisma.inquiry.update({ where: { id }, data: { handled } }).catch(() => {});
  revalidatePath("/admin", "layout");
  redirect("/admin/messages");
}

export async function deleteInquiry(formData: FormData): Promise<void> {
  await requireAdmin();
  await prisma.inquiry.delete({ where: { id: int(formData.get("id")) } }).catch(() => {});
  revalidatePath("/admin", "layout");
  redirect("/admin/messages");
}
