"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import type { readProductDetail } from "@/lib/catalog";
import { formatCatalogPrice } from "@/lib/catalog-price";

type Product = Extract<Awaited<ReturnType<typeof readProductDetail>>, { status: "found" }>["product"];

export function ProductGallery({ photos }: { photos: Product["photos"] }) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const photo = photos[photoIndex];

  return (
    <div className="grid min-w-0 items-start gap-3 sm:grid-cols-[auto_minmax(0,1fr)]">
      <div className="relative aspect-square overflow-hidden rounded-card bg-warm sm:col-start-2 sm:row-start-1">
        <Image src={photo.path} alt={photo.alt} fill sizes="(min-width: 768px) 50vw, 92vw" className="object-cover" />
      </div>
      {photos.length > 1 && (
        <div role="group" aria-label="Product photos" className="flex flex-wrap gap-2 sm:col-start-1 sm:row-start-1 sm:flex-col">
          {photos.map((item, index) => (
            <button
              key={item.path}
              type="button"
              aria-label={item.alt}
              aria-pressed={index === photoIndex}
              onClick={() => setPhotoIndex(index)}
              className="relative size-14 cursor-pointer overflow-hidden rounded-card border-2 border-border bg-warm aria-pressed:border-accent"
            >
              <Image src={item.path} alt="" fill sizes="56px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProductSizes({ variants, children }: { variants: Product["variants"]; children: ReactNode }) {
  const [selectedId, setSelectedId] = useState<string>();
  const multiSize = variants.length > 1;
  const first = variants[0];
  const selected = multiSize ? variants.find(variant => variant.id === selectedId) : first;
  const allSoldOut = variants.every(variant => !variant.available);

  return (
    <div className="mt-4 space-y-4">
      <p className="text-xl tabular-nums" aria-live="polite" aria-atomic="true">
        {selected ? formatCatalogPrice(selected.priceMinor) : `From ${formatCatalogPrice(first.priceMinor)}`}
      </p>
      {children}
      {multiSize && (
        <fieldset className="min-w-0">
          <legend className="mb-2 font-medium">Choose a size</legend>
          <div className="flex flex-wrap gap-2">
            {variants.map((variant) => (
              <label
                key={variant.id}
                className="min-h-14 min-w-24 cursor-pointer rounded-card border border-border px-3 py-2 has-checked:border-accent has-checked:bg-olive has-disabled:cursor-default has-disabled:bg-warm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
              >
                <input
                  type="radio"
                  name="size"
                  value={variant.id}
                  checked={selectedId === variant.id}
                  disabled={!variant.available}
                  onChange={() => setSelectedId(variant.id)}
                  className="sr-only"
                />
                <span className="block font-medium">{variant.label}</span>
                {!variant.available && <span className="block text-sm text-muted">Sold out</span>}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <div role="status" aria-atomic="true" className="flex min-h-6 flex-wrap gap-x-3 text-sm text-muted">
        {selected ? (
          <>
            <span className="font-medium">{selected.label}</span>
            {selected.dimensions && <span>Dimensions {selected.dimensions}</span>}
            <span className={selected.available ? "font-medium text-accent" : undefined}>
              {selected.available ? "In stock" : "Sold out"}
            </span>
          </>
        ) : allSoldOut ? "All sizes are sold out." : "Select a size to see dimensions and availability."}
      </div>
    </div>
  );
}
