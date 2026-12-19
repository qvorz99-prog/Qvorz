"use client";

import { useRef, useState } from "react";

export type SizeRow = { id: string; label: string; price: number | ""; oldPrice: number | ""; stock: number | ""; inStock: boolean };
type Row = SizeRow & { k: number };

type Base = { size: string; price: number | ""; oldPrice: number | ""; stock: number; inStock: boolean };

export default function ProductPricing({ base, sizes }: { base: Base; sizes: SizeRow[] }) {
  const seq = useRef(sizes.length + 1);
  const [multi, setMulti] = useState(sizes.length > 0);
  const [rows, setRows] = useState<Row[]>(sizes.map((s, i) => ({ ...s, k: i })));

  const add = () => setRows((r) => [...r, { k: seq.current++, id: "", label: "", price: "", oldPrice: "", stock: 10, inStock: true }]);
  const drop = (k: number) => setRows((r) => r.filter((x) => x.k !== k));

  return (
    <div className="space-y-6">
      <label className="flex items-center gap-3 text-sm font-semibold">
        <input
          type="checkbox"
          checked={multi}
          onChange={(e) => { setMulti(e.target.checked); if (e.target.checked && rows.length === 0) setRows([
            { k: seq.current++, id: "", label: base.size || "100 ml", price: base.price, oldPrice: base.oldPrice, stock: base.stock, inStock: base.inStock },
            { k: seq.current++, id: "", label: "", price: "", oldPrice: "", stock: 10, inStock: true },
          ]); }}
          className="h-4 w-4 accent-[#1F4D34]"
        />
        This oil comes in more than one size (each size has its own price and stock)
      </label>

      {!multi ? (
        <>
          <div>
            <label className="label" htmlFor="size">Quantity / size (e.g. 100 ml)</label>
            <input id="size" name="size" defaultValue={base.size} placeholder="100 ml" className="field" />
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            <div>
              <label className="label" htmlFor="price">Price (selling)</label>
              <input id="price" name="price" type="number" min={0} required defaultValue={base.price} className="field" />
            </div>
            <div>
              <label className="label" htmlFor="oldPrice">Old price (cut)</label>
              <input id="oldPrice" name="oldPrice" type="number" min={0} defaultValue={base.oldPrice} placeholder="optional" className="field" />
            </div>
            <div>
              <label className="label" htmlFor="stock">Units in stock</label>
              <input id="stock" name="stock" type="number" min={0} required defaultValue={base.stock} className="field" />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" name="inStock" defaultChecked={base.inStock} className="h-4 w-4 accent-[#1F4D34]" />
            In stock (untick = Out of stock)
          </label>
        </>
      ) : (
        <div className="space-y-4">
          {rows.map((r, i) => (
            <div key={r.k} className="border-2 border-ink/30 p-4">
              <input type="hidden" name="v_id" value={r.id} />
              <div className="grid gap-4 sm:grid-cols-4">
                <div className="sm:col-span-1">
                  <label className="label" htmlFor={`vl${r.k}`}>Size name</label>
                  <input id={`vl${r.k}`} name="v_label" required defaultValue={r.label} placeholder="100 ml" className="field" />
                </div>
                <div>
                  <label className="label" htmlFor={`vp${r.k}`}>Price</label>
                  <input id={`vp${r.k}`} name="v_price" type="number" min={1} required defaultValue={r.price} className="field" />
                </div>
                <div>
                  <label className="label" htmlFor={`vo${r.k}`}>Old price (cut)</label>
                  <input id={`vo${r.k}`} name="v_old" type="number" min={0} defaultValue={r.oldPrice} placeholder="optional" className="field" />
                </div>
                <div>
                  <label className="label" htmlFor={`vs${r.k}`}>Units in stock</label>
                  <input id={`vs${r.k}`} name="v_stock" type="number" min={0} required defaultValue={r.stock} className="field" />
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 font-semibold">
                  <input type="checkbox" name="v_in" value={String(i)} defaultChecked={r.inStock} className="h-4 w-4 accent-[#1F4D34]" />
                  In stock
                </label>
                {rows.length > 1 && (
                  <button type="button" onClick={() => drop(r.k)} className="text-xs font-semibold text-red-700 underline underline-offset-4">Remove this size</button>
                )}
              </div>
            </div>
          ))}
          {rows.length < 12 && <button type="button" onClick={add} className="btn-ghost !px-4 !py-2 text-sm">+ Add another size</button>}
          <p className="text-xs text-clay">The shop shows &quot;From&quot; the lowest price on the product card, and the customer picks a size on the product page.</p>
        </div>
      )}
    </div>
  );
}
