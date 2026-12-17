// Edge-safe: used by middleware and server code. The admin lives at /<ADMIN_PATH>.
// No ADMIN_PATH (or a weak one) means there is no admin at all.
export function adminBase(): string {
  const p = (process.env.ADMIN_PATH || "").replace(/^\/+|\/+$/g, "");
  return /^[A-Za-z0-9_-]{8,64}$/.test(p) ? p : "";
}

export function adminHref(sub = ""): string {
  const b = adminBase();
  if (!b) return "/";
  if (!sub || sub === "/") return `/${b}`;
  return `/${b}${sub.startsWith("/") ? sub : "/" + sub}`;
}

// The real folder name under /app. Never reachable directly (middleware returns 404).
export const INTERNAL = "/internal-admin";
