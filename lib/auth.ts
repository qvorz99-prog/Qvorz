// Works in both the Edge runtime (middleware) and Node (route handlers).
export const COOKIE = "qv_admin";
const WEEK = 1000 * 60 * 60 * 24 * 7;
const enc = new TextEncoder();

async function hmac(msg: string) {
  const secret = process.env.SESSION_SECRET || "";
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(msg));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export async function createToken() {
  const exp = Date.now() + WEEK;
  return `${exp}.${await hmac(`qvorz-admin|${exp}`)}`;
}

export async function verifyToken(token?: string | null) {
  if (!token || !process.env.SESSION_SECRET) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig) return false;
  if (Number(exp) < Date.now()) return false;
  return safeEqual(sig, await hmac(`qvorz-admin|${exp}`));
}

export function checkCredentials(user: string, pass: string) {
  const u = process.env.ADMIN_USER;
  const p = process.env.ADMIN_PASS;
  if (!u || !p) return false;
  return safeEqual(user, u) && safeEqual(pass, p);
}

export const SESSION_MAX_AGE = WEEK / 1000;
