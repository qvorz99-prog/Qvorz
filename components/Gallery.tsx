"use client";

import { useState } from "react";
import Bottle from "./Bottle";

export default function Gallery({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0);
  const n = images.length;
  const go = (d: number) => setI((x) => (x + d + n) % n);

  return (
    <div>
      <div className="relative aspect-square overflow-hidden border border-ink/10 bg-bone" data-fly>
        {n ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={images[i]} alt={`${name}, photo ${i + 1} of ${n}`} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-end justify-center pb-12">
            <Bottle className="h-[80%]" />
          </div>
        )}
      </div>
      {n > 1 && (
        <div className="mt-4 flex items-center justify-center gap-8 text-sm">
          <button onClick={() => go(-1)} aria-label="Previous image" className="grid h-10 w-10 place-items-center text-xl">‹</button>
          <span className="tabular-nums text-clay" aria-live="polite">{i + 1}/{n}</span>
          <button onClick={() => go(1)} aria-label="Next image" className="grid h-10 w-10 place-items-center text-xl">›</button>
        </div>
      )}
    </div>
  );
}
