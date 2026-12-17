import bcrypt from "bcryptjs";
import { createHash, randomBytes, timingSafeEqual } from "crypto";

const digest = (s: string) => createHash("sha256").update(s).digest();
const safeEq = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));

let dummyHash = "";
const dummy = () => (dummyHash ||= bcrypt.hashSync(randomBytes(12).toString("hex"), 12));

// ADMIN_USER + ADMIN_PASS_HASH (bcrypt). A bcrypt compare always runs, even for a wrong
// username, so response time does not reveal whether the username exists.
// Temporary fallback: if ADMIN_PASS_HASH is not set, the old plain ADMIN_PASS still works.
export async function checkCredentials(user: string, pass: string): Promise<boolean> {
  const U = process.env.ADMIN_USER || "";
  const H = process.env.ADMIN_PASS_HASH || "";
  const userOk = U.length > 0 && safeEq(user, U);
  if (H) {
    const ok = await bcrypt.compare(pass, userOk ? H : dummy());
    return userOk && ok;
  }
  const P = process.env.ADMIN_PASS || "";
  if (!P) return false;
  if (process.env.NODE_ENV === "production") console.warn("[security] ADMIN_PASS_HASH is not set, using plain ADMIN_PASS. Set a bcrypt hash and delete ADMIN_PASS.");
  return userOk && safeEq(pass, P);
}
