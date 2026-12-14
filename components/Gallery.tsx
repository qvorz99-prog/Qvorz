"use client";

import { useState } from "react";
import Bottle from "./Bottle";

export default function Gallery({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0);

  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-bone">
        {images.length ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={images[i]} alt={name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-end justify-center pb-12">
            <Bottle className="h-[80%]" />
          </div>
        )}
      </div>
      {images.length > 1 && (
        <div className="mt-4 flex gap-3">
          {images.map((src, n) => (
            <button
              key={src}
              onClick={() => setI(n)}
              aria-label={`Show image ${n + 1}`}
              className={`h-20 w-16 overflow-hidden rounded border-2 transition ${
                n === i ? "border-ink" : "border-transparent opacity-60 hover:opacity-100"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
