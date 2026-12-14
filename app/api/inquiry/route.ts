import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { EMAIL_RE, domainCanReceiveMail } from "@/lib/email";

export const runtime = "nodejs";

function bad(error: string, field?: string, status = 400) {
  return NextResponse.json({ error, field }, { status });
}

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b) return bad("Invalid request");

  // hidden field that only bots fill in
  if (String(b.website ?? "").trim() !== "") return NextResponse.json({ ok: true });

  const kind = b.kind === "RESELLER" ? "RESELLER" : "CONTACT";
  const name = String(b.name ?? "").trim().slice(0, 100);
  const email = String(b.email ?? "").trim().toLowerCase().slice(0, 200);
  const phone = String(b.phone ?? "").trim().slice(0, 30);
  const city = String(b.city ?? "").trim().slice(0, 80);
  const message = String(b.message ?? "").trim().slice(0, 2000);

  if (name.length < 2) return bad("Please enter your name", "name");
  if (!EMAIL_RE.test(email)) return bad("Enter a valid email address", "email");
  if (kind === "CONTACT" && message.length < 5) return bad("Please write your message", "message");

  if (!(await domainCanReceiveMail(email.split("@")[1]))) {
    return bad("This email domain doesn't look real. Please check the spelling.", "email");
  }

  // at most 5 submissions per email per hour
  const recent = await prisma.inquiry.count({
    where: { email, createdAt: { gt: new Date(Date.now() - 60 * 60 * 1000) } },
  });
  if (recent >= 5) return bad("Too many messages. Please try again later.", undefined, 429);

  await prisma.inquiry.create({ data: { kind, name, email, phone, city, message } });
  return NextResponse.json({ ok: true });
}
