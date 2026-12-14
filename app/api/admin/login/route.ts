import { NextResponse } from "next/server";
import { COOKIE, SESSION_MAX_AGE, checkCredentials, createToken } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!process.env.ADMIN_USER || !process.env.ADMIN_PASS || !process.env.SESSION_SECRET) {
    return NextResponse.json(
      { error: "Admin is not set up. Add ADMIN_USER, ADMIN_PASS and SESSION_SECRET to your .env file." },
      { status: 500 }
    );
  }
  const { user, pass } = await req.json().catch(() => ({ user: "", pass: "" }));
  if (!checkCredentials(String(user ?? ""), String(pass ?? ""))) {
    await new Promise((r) => setTimeout(r, 700)); // slow down guessing
    return NextResponse.json({ error: "Wrong username or password" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, await createToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return res;
}
