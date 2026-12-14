export type Wallet = { id: "JAZZCASH" | "EASYPAISA"; label: string; number: string; name: string };

// The wallets that have a number filled in the admin dashboard.
export function wallets(s: Record<string, string>): Wallet[] {
  const out: Wallet[] = [];
  if (s["pay.jazzcash.number"].trim()) {
    out.push({ id: "JAZZCASH", label: "JazzCash", number: s["pay.jazzcash.number"].trim(), name: s["pay.jazzcash.name"].trim() });
  }
  if (s["pay.easypaisa.number"].trim()) {
    out.push({ id: "EASYPAISA", label: "Easypaisa", number: s["pay.easypaisa.number"].trim(), name: s["pay.easypaisa.name"].trim() });
  }
  return out;
}

export const isWallet = (m: string) => m === "JAZZCASH" || m === "EASYPAISA";

export function methodLabel(m: string) {
  return m === "COD" ? "Cash on delivery" : m === "JAZZCASH" ? "JazzCash" : m === "EASYPAISA" ? "Easypaisa" : m;
}
