"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";

export async function markAllRead(): Promise<void> {
  await requireAdmin();
  await prisma.notification.updateMany({ where: { read: false }, data: { read: true } });
  revalidatePath("/internal-admin", "layout");
}

export async function markRead(id: number): Promise<void> {
  await requireAdmin();
  if (Number.isInteger(id)) await prisma.notification.updateMany({ where: { id }, data: { read: true } });
}

type Sub = { endpoint?: string; keys?: { p256dh?: string; auth?: string } };

export async function savePushSub(sub: Sub): Promise<void> {
  await requireAdmin();
  const endpoint = String(sub?.endpoint ?? "");
  const p256dh = String(sub?.keys?.p256dh ?? "");
  const auth = String(sub?.keys?.auth ?? "");
  if (!/^https:\/\//.test(endpoint) || endpoint.length > 700 || !p256dh || p256dh.length > 200 || !auth || auth.length > 100) {
    throw new Error("Bad subscription");
  }
  await prisma.pushSub.upsert({ where: { endpoint }, create: { endpoint, p256dh, auth }, update: { p256dh, auth } });
}

export async function removePushSub(endpoint: string): Promise<void> {
  await requireAdmin();
  await prisma.pushSub.deleteMany({ where: { endpoint: String(endpoint) } });
}
