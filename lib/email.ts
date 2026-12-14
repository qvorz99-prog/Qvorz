import dns from "dns/promises";

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// True when the email's domain exists and can receive mail.
// If DNS is slow or unreachable we say yes, so a real customer is never blocked.
export async function domainCanReceiveMail(domain: string): Promise<boolean> {
  const timeout = new Promise<"timeout">((r) => setTimeout(() => r("timeout"), 4000));
  const missing = (e: unknown) => ["ENODATA", "ENOTFOUND", "NXDOMAIN"].includes((e as NodeJS.ErrnoException).code ?? "");
  try {
    const mx = await Promise.race([dns.resolveMx(domain), timeout]);
    if (mx === "timeout" || mx.length > 0) return true;
  } catch (e) {
    if (!missing(e)) return true;
  }
  try {
    const a = await Promise.race([dns.resolve4(domain), timeout]);
    return a === "timeout" ? true : a.length > 0;
  } catch (e) {
    return !missing(e);
  }
}
