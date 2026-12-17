"use server";

import { randomBytes } from "crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { COOKIE, SESSION_MAX_AGE, readSid, signSid } from "@/lib/auth";
import { hashSid } from "@/lib/admin";
import { adminHref } from "@/lib/adminpath";
import { checkCredentials } from "@/lib/adminauth";
import { clearKey, clientIp, isLocked, recordFail } from "@/lib/ratelimit";

const FIFTEEN_MIN = 15 * 60 * 1000;
export type LoginState = { error: string };

export async function loginAction(_prev: LoginState, fd: FormData): Promise<LoginState> {
  const user = String(fd.get("user") || "").slice(0, 100);
  const pass = String(fd.get("pass") || "").slice(0, 200);
  const ip = clientIp(headers());
  const kUser = `login:${ip}:${user.toLowerCase()}`; // 5 wrong tries for the same IP + username
  const kIp = `login:${ip}`; // 20 wrong tries from one IP, any username

  try {
    if (await isLocked([kUser, kIp])) {
      return { error: "Too many attempts. Try again in 15 minutes." };
    }
    if (!(await checkCredentials(user, pass))) {
      await recordFail(kUser, 5, FIFTEEN_MIN, FIFTEEN_MIN);
      await recordFail(kIp, 20, FIFTEEN_MIN, FIFTEEN_MIN);
      return { error: "Invalid credentials" };
    }
    await clearKey(kUser);

    const sid = randomBytes(32).toString("hex");
    await prisma.adminSession.deleteMany({ where: { expiresAt: { lt: new Date() } } });
    await prisma.adminSession.create({
      data: { id: hashSid(sid), expiresAt: new Date(Date.now() + SESSION_MAX_AGE * 1000) },
    });
    cookies().set(COOKIE, await signSid(sid), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE,
    });
  } catch (e) {
    console.error("login error", e);
    return { error: "Invalid credentials" };
  }
  redirect(adminHref("/"));
}

export async function logoutAction(): Promise<void> {
  const sid = await readSid(cookies().get(COOKIE)?.value);
  if (sid) await prisma.adminSession.deleteMany({ where: { id: hashSid(sid) } }).catch(() => {});
  cookies().set(COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
  redirect(adminHref("/login"));
}
