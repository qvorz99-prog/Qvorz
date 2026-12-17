import { prisma } from "./prisma";

export function clientIp(h: Headers): string {
  const xf = h.get("x-forwarded-for");
  return ((xf ? xf.split(",")[0] : h.get("x-real-ip")) || "unknown").trim().slice(0, 64);
}

// ---- login lockout -------------------------------------------------------
export async function isLocked(keys: string[]): Promise<boolean> {
  const rows = await prisma.rateLimit.findMany({
    where: { key: { in: keys }, lockedUntil: { gt: new Date() } },
    select: { key: true },
  });
  return rows.length > 0;
}

export async function recordFail(key: string, max: number, windowMs: number, lockMs: number) {
  const now = Date.now();
  const row = await prisma.rateLimit.findUnique({ where: { key } });
  if (!row || now - row.windowStart.getTime() > windowMs) {
    await prisma.rateLimit.upsert({
      where: { key },
      create: { key, count: 1, windowStart: new Date(now) },
      update: { count: 1, windowStart: new Date(now), lockedUntil: null },
    });
    return;
  }
  const count = row.count + 1;
  await prisma.rateLimit.update({
    where: { key },
    data: { count, lockedUntil: count >= max ? new Date(now + lockMs) : row.lockedUntil },
  });
}

export async function clearKey(key: string) {
  await prisma.rateLimit.deleteMany({ where: { key } });
}

// ---- public endpoints ----------------------------------------------------
// true = allowed. If the database is unreachable the request is allowed (the shop stays up).
export async function allow(key: string, max: number, windowMs: number): Promise<boolean> {
  try {
    const now = Date.now();
    const row = await prisma.rateLimit.findUnique({ where: { key } });
    if (!row || now - row.windowStart.getTime() > windowMs) {
      await prisma.rateLimit.upsert({
        where: { key },
        create: { key, count: 1, windowStart: new Date(now) },
        update: { count: 1, windowStart: new Date(now), lockedUntil: null },
      });
      return true;
    }
    if (row.count >= max) return false;
    await prisma.rateLimit.update({ where: { key }, data: { count: { increment: 1 } } });
    return true;
  } catch (e) {
    console.error("rate limit error", e);
    return true;
  }
}
