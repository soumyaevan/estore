"use client";

import { useEffect, useRef, useState } from "react";
import type { readShopCatalog } from "@/lib/catalog";
import { ProductGrid } from "../product-grid";
import { matchingProducts, readShopSelection, shopHref, type ShopSelection, type ShopSort } from "./shop-query";

type ShopCatalog = NonNullable<Awaited<ReturnType<typeof readShopCatalog>>>;

export function ShopGrid({ catalog, initialQuery }: { catalog: ShopCatalog; initialQuery: string }) {
  const { categories, products } = catalog;
  const [selection, setSelection] = useState(() => readShopSelection(new URLSearchParams(initialQuery), categories));
  const searchInput = useRef<HTMLInputElement>(null);
  const matches = matchingProducts(products, selection);

  useEffect(() => {
    const restoreFromHistory = () => {
      setSelection(readShopSelection(new URLSearchParams(window.location.search), categories));
    };
    window.addEventListener("popstate", restoreFromHistory);
    return () => window.removeEventListener("popstate", restoreFromHistory);
  }, [categories]);

  function updateSelection(change: Partial<ShopSelection>, history: "pushState" | "replaceState") {
    const next = { ...selection, ...change, ignored: [] };
    setSelection(next);
    const href = shopHref(next);
    if (href !== window.location.pathname + window.location.search) {
      window.history[history](null, "", href);
    }
  }

  return (
    <>
      <form
        aria-label="Filter products"
        className="flex flex-wrap items-center justify-between gap-4 border-y border-border py-4"
        onSubmit={(event) => event.preventDefault()}
      >
        <fieldset className="flex min-w-0 flex-wrap items-center gap-2">
          <legend className="sr-only">Category</legend>
          {[{ id: "", name: "All products", slug: "" }, ...categories].map((category) => (
            <label key={category.slug} className="relative cursor-pointer">
              <input
                className="peer sr-only"
                type="radio"
                name="category"
                value={category.slug}
                checked={selection.category === category.slug}
                onChange={() => updateSelection({ category: category.slug }, "pushState")}
              />
              <span className="inline-flex min-h-11 items-center rounded-full border border-border bg-surface px-4 text-sm font-medium peer-checked:border-accent peer-checked:bg-accent peer-checked:text-accent-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                {category.name}
              </span>
            </label>
          ))}
        </fieldset>
        <div className="flex w-full min-w-0 flex-wrap gap-2 sm:w-auto">
          <label className="min-w-36 flex-1 sm:flex-none">
            <span className="sr-only">Search products</span>
            <input
              ref={searchInput}
              className="min-h-11 w-full rounded-card border border-border bg-surface px-3 text-base sm:w-44 sm:text-sm"
              type="search"
              name="q"
              placeholder="Search products"
              value={selection.q}
              onChange={(event) => updateSelection({ q: event.currentTarget.value }, "replaceState")}
            />
          </label>
          <label>
            <span className="sr-only">Sort by</span>
            <select
              className="min-h-11 rounded-card border border-border bg-surface px-3 text-base sm:text-sm"
              name="sort"
              value={selection.sort}
              onChange={(event) => updateSelection({ sort: event.currentTarget.value as ShopSort }, "pushState")}
            >
              <option value="newest">Newest first</option>
              <option value="price-asc">Price low to high</option>
              <option value="price-desc">Price high to low</option>
            </select>
          </label>
        </div>
      </form>

      {selection.ignored.length > 0 && (
        <p role="status" className="mt-4 text-sm text-muted">
          Ignored invalid URL settings for {selection.ignored.join(", ")}.
        </p>
      )}

      <div className="mt-4 flex flex-wrap justify-between gap-2 text-sm text-muted">
        <p role="status" aria-atomic="true">{matches.length} {matches.length === 1 ? "product" : "products"}</p>
        <p>Prices in NOK</p>
      </div>

      {matches.length > 0 ? (
        <ProductGrid products={matches} />
      ) : (
        <section className="mt-5 rounded-card bg-warm p-5" aria-labelledby="empty-shop">
          <h2 id="empty-shop" className="text-body font-medium">
            {products.length === 0 ? "No products are available yet" : "No products match"}
          </h2>
          {products.length > 0 && (
            <button
              className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-accent underline underline-offset-4"
              type="button"
              onClick={() => {
                updateSelection({ category: "", q: "", sort: "newest" }, "pushState");
                searchInput.current?.focus();
              }}
            >
              Reset filters
            </button>
          )}
        </section>
      )}
    </>
  );
}
