import Link from "next/link";
import { adminHref } from "@/lib/adminpath";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { money, parseImages } from "@/lib/format";
import { deleteProduct } from "../../actions";
import ConfirmButton from "@/components/admin/ConfirmButton";
import Bottle from "@/components/Bottle";

export const dynamic = "force-dynamic";

export default async function ProductsAdmin() {
  await requireAdmin();
  const products = await prisma.product.findMany({ orderBy: { createdAt: "asc" } });

  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-4xl">Products</h1>
        <Link href={adminHref("/products/new")} className="btn">+ Add product</Link>
      </div>

      <div className="mt-8 divide-y divide-ink/15 border-y border-ink/30">
        {products.length === 0 && <p className="py-8 text-sm text-clay">No products yet. Add your first oil.</p>}
        {products.map((p) => {
          const img = parseImages(p.images)[0];
          return (
            <div key={p.id} className="flex flex-wrap items-center gap-4 py-4">
              <div className="grid h-16 w-14 shrink-0 place-items-center overflow-hidden rounded bg-bone">
                {img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={img} alt="" className="h-full w-full object-cover" />
                ) : (
                  <Bottle className="h-12" />
                )}
              </div>
              <div className="min-w-[10rem] flex-1">
                <p className="font-display text-xl">{p.name}</p>
                <p className="text-xs uppercase tracking-widest text-clay">{p.size}</p>
              </div>
              <div className="tabular-nums">
                {money(p.price)}
                {p.oldPrice ? <span className="ml-2 text-sm text-clay line-through">{money(p.oldPrice)}</span> : null}
              </div>
              <div className="w-28 text-sm">
                {!p.inStock || p.stock === 0 ? (
                  <span className="font-semibold text-red-700">Out of stock</span>
                ) : (
                  <span>{p.stock} in stock</span>
                )}
                {!p.active && <span className="block text-xs text-clay">Hidden</span>}
              </div>
              <div className="flex items-center gap-4 text-sm font-semibold">
                <Link href={adminHref(`/products/${p.id}`)} className="underline underline-offset-4 hover:text-amber-deep">Edit</Link>
                <form action={deleteProduct}>
                  <input type="hidden" name="id" value={p.id} />
                  <ConfirmButton message={`Delete "${p.name}"? This cannot be undone.`} className="text-red-700 underline underline-offset-4">
                    Delete
                  </ConfirmButton>
                </form>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
