// Edge-safe session cookie helpers (used by middleware and Node code).
// The cookie holds "<random session id>.<HMAC>". Middleware only checks the signature;
// requireAdmin() (lib/admin.ts) also checks the session row in the database.
export const COOKIE = "qv_admin";
export const SESSION_MAX_AGE = 60 * 60 * 8; // 8 hours
const enc = new TextEncoder();

async function hmac(msg: string) {
  const secret = process.env.SESSION_SECRET || "";
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(msg));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

const secretOk = () => (process.env.SESSION_SECRET || "").length >= 16;

export async function signSid(sid: string) {
  return `${sid}.${await hmac(`qvorz-session|${sid}`)}`;
}

// Returns the session id when the cookie signature is valid, otherwise null.
export async function readSid(cookie?: string | null): Promise<string | null> {
  if (!cookie || !secretOk()) return null;
  const [sid, sig] = cookie.split(".");
  if (!sid || !sig || !/^[a-f0-9]{64}$/.test(sid)) return null;
  return safeEqual(sig, await hmac(`qvorz-session|${sid}`)) ? sid : null;
}
