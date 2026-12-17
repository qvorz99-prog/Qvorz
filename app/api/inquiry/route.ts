import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { clean } from "@/lib/sanitize";
import { notify } from "@/lib/notify";
import { allow, clientIp } from "@/lib/ratelimit";
import { EMAIL_RE, domainCanReceiveMail } from "@/lib/email";

export const runtime = "nodejs";

function bad(error: string, field?: string, status = 400) {
  return NextResponse.json({ error, field }, { status });
}

export async function POST(req: Request) {
  if (!(await allow(`inquiry:${clientIp(headers())}`, 8, 60 * 60 * 1000))) return bad("Too many messages. Please try again later.", undefined, 429);
  const b = await req.json().catch(() => null);
  if (!b) return bad("Invalid request");

  // hidden field that only bots fill in
  if (String(b.website ?? "").trim() !== "") return NextResponse.json({ ok: true });

  const kind = b.kind === "RESELLER" ? "RESELLER" : "CONTACT";
  const name = clean(b.name, 100);
  const email = clean(b.email, 200).toLowerCase();
  const phone = clean(b.phone, 30);
  const city = clean(b.city, 80);
  const message = clean(b.message, 2000);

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
  await notify({
    kind: "INQUIRY",
    title: kind === "RESELLER" ? "New reseller request" : "New message",
    body: `${name}${city ? ", " + city : ""} · ${email}`,
    link: "/messages",
  });
  return NextResponse.json({ ok: true });
}
