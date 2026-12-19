export type Variant = { id: string; label: string; price: number; oldPrice: number | null; stock: number; inStock: boolean; position: number };

export const vOk = (v: { inStock: boolean; stock: number }) => v.inStock && v.stock > 0;

// Cart / checkout line key: "productId" for a plain product, "productId:variantId" for a size.
export const lineId = (productId: string, variantId?: string | null) => (variantId ? `${productId}:${variantId}` : productId);
export function parseLine(id: string): { productId: string; variantId?: string } {
  const [productId, variantId] = id.split(":");
  return { productId, variantId: variantId || undefined };
}

// The size shown first: cheapest one that is in stock, otherwise the cheapest.
export function defaultVariant<T extends Variant>(vs: T[]): T | undefined {
  const pool = vs.some(vOk) ? vs.filter(vOk) : vs;
  return [...pool].sort((a, b) => a.price - b.price || a.position - b.position)[0];
}

// Product-level summary kept in sync with its sizes (so cards, search feeds and counts keep working).
export function summary(vs: Pick<Variant, "label" | "price" | "oldPrice" | "stock" | "inStock">[]) {
  const live = vs.filter(vOk);
  const best = [...(live.length ? live : vs)].sort((a, b) => a.price - b.price)[0];
  return {
    size: vs.map((v) => v.label).join(" / "),
    price: best.price,
    oldPrice: best.oldPrice,
    stock: live.reduce((n, v) => n + v.stock, 0),
    inStock: live.length > 0,
  };
}
