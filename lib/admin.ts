import { createHash } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";
import { COOKIE, readSid } from "./auth";
import { adminHref } from "./adminpath";

export const hashSid = (sid: string) => createHash("sha256").update(sid).digest("hex");

// True only when the cookie is signed AND a live session row exists in the database.
export async function isAdmin(): Promise<boolean> {
  const sid = await readSid(cookies().get(COOKIE)?.value);
  if (!sid) return false;
  try {
    const row = await prisma.adminSession.findUnique({ where: { id: hashSid(sid) } });
    return !!row && row.expiresAt.getTime() > Date.now();
  } catch {
    return false;
  }
}

// Call at the top of EVERY admin page and EVERY admin server action.
export async function requireAdmin() {
  if (!(await isAdmin())) redirect(adminHref("/login"));
}
