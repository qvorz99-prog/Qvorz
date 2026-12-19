import Link from "next/link";
import { adminHref } from "@/lib/adminpath";
import { requireAdmin } from "@/lib/admin";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { parseImages } from "@/lib/format";
import ProductPricing from "@/components/admin/ProductPricing";
import { saveProduct } from "../../../actions";

export const dynamic = "force-dynamic";

export default async function ProductEditor({ params }: { params: { id: string } }) {
  await requireAdmin();
  const isNew = params.id === "new";
  const p = isNew ? null : await prisma.product.findUnique({ where: { id: params.id }, include: { variants: { orderBy: { position: "asc" } } } });
  if (!isNew && !p) notFound();

  const images = parseImages(p?.images);

  return (
    <div className="max-w-3xl">
      <Link href={adminHref("/products")} className="text-sm font-semibold text-clay hover:text-ink">← Products</Link>
      <h1 className="mt-3 font-display text-4xl">{isNew ? "Add product" : `Edit ${p!.name}`}</h1>

      <form action={saveProduct} className="mt-10 space-y-8">
        {p && <input type="hidden" name="id" value={p.id} />}

        <div>
          <label className="label" htmlFor="name">Name</label>
          <input id="name" name="name" required defaultValue={p?.name} className="field" />
        </div>

        <ProductPricing
          base={{ size: p?.size ?? "", price: p?.price ?? "", oldPrice: p?.oldPrice ?? "", stock: p?.stock ?? 10, inStock: p?.inStock ?? true }}
          sizes={(p?.variants ?? []).map((v) => ({ id: v.id, label: v.label, price: v.price, oldPrice: v.oldPrice ?? "", stock: v.stock, inStock: v.inStock }))}
        />

        <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm font-semibold">
          <label className="flex items-center gap-2">
            <input type="checkbox" name="active" defaultChecked={p?.active ?? true} className="h-4 w-4 accent-[#1F4D34]" />
            Visible on website
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="featured" defaultChecked={p?.featured ?? false} className="h-4 w-4 accent-[#1F4D34]" />
            Show first
          </label>
        </div>

        <details className="border-2 border-ink/30 p-4" open={!!(p?.about || p?.description || p?.tagline)}>
          <summary className="cursor-pointer text-sm font-semibold">More details (optional)</summary>
          <div className="mt-5 space-y-6">
            <div>
              <label className="label" htmlFor="tagline">Short line under the name</label>
              <input id="tagline" name="tagline" defaultValue={p?.tagline} className="field" />
            </div>
            <div>
              <label className="label" htmlFor="about">About</label>
              <textarea id="about" name="about" rows={3} defaultValue={p?.about} className="field resize-y" />
            </div>
            <div>
              <label className="label" htmlFor="description">Description</label>
              <textarea id="description" name="description" rows={6} defaultValue={p?.description} className="field resize-y" />
            </div>
          </div>
        </details>

        <details className="border-2 border-ink/30 p-4" open={!!(p?.seoTitle || p?.seoDescription)}>
          <summary className="cursor-pointer text-sm font-semibold">Google / search details (optional)</summary>
          <p className="mt-3 text-xs text-clay">Leave all of these empty and the site writes them for you from the name, size and description.</p>
          <div className="mt-5 space-y-6">
            <div>
              <label className="label" htmlFor="seoTitle">Page title in Google (up to 70 characters)</label>
              <input id="seoTitle" name="seoTitle" maxLength={70} defaultValue={p?.seoTitle} placeholder="Automatic" className="field" />
            </div>
            <div>
              <label className="label" htmlFor="seoDescription">Description in Google (up to 170 characters)</label>
              <textarea id="seoDescription" name="seoDescription" rows={2} maxLength={170} defaultValue={p?.seoDescription} placeholder="Automatic" className="field resize-y" />
            </div>
            <div>
              <label className="label" htmlFor="slug">Web address ending</label>
              <input id="slug" name="slug" defaultValue={p?.slug} placeholder="Automatic, from the name" className="field" />
            </div>
          </div>
        </details>

        <div>
          <span className="label">Photos</span>
          {images.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-4">
              {images.map((src) => (
                <label key={src} className="relative block cursor-pointer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-28 w-24 rounded object-cover" />
                  <span className="mt-1 flex items-center justify-center gap-1.5 text-xs">
                    <input type="checkbox" name="keep" value={src} defaultChecked className="accent-[#1F4D34]" /> keep
                  </span>
                </label>
              ))}
            </div>
          )}
          <input type="file" name="files" accept="image/*" multiple className="block w-full text-sm file:mr-4 file:rounded-full file:border-0 file:bg-ink file:px-4 file:py-2 file:text-sm file:font-semibold file:text-paper" />
          <p className="mt-2 text-xs text-clay">jpg, png, webp · max 4 MB in total per save · untick &quot;keep&quot; to remove a photo. The first photo is the main one.</p>
        </div>

        <div className="flex gap-3 border-t border-ink/20 pt-6">
          <button className="btn px-8">{isNew ? "Add product" : "Save changes"}</button>
          <Link href={adminHref("/products")} className="btn-ghost">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
