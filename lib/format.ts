export const CURRENCY = process.env.NEXT_PUBLIC_CURRENCY || "PKR";
export const DELIVERY = Number(process.env.NEXT_PUBLIC_DELIVERY_CHARGE ?? 200);

export function money(n: number) {
  const sym = CURRENCY === "PKR" ? "Rs" : CURRENCY;
  return `${sym} ${n.toLocaleString("en-US")}`;
}

export function parseImages(s?: string | null): string[] {
  return (s || "")
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);
}

export function discountPct(price: number, oldPrice?: number | null) {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isAvailable(p: { inStock: boolean; stock: number; active?: boolean }) {
  return p.inStock && p.stock > 0 && p.active !== false;
}

export function fmtDate(d: Date) {
  return d.toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Karachi",
  });
}
