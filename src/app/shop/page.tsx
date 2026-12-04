import type { Metadata } from "next";
import { Suspense } from "react";
import { readShopCatalog } from "@/lib/catalog";
import { StorefrontFooter, StorefrontHeader } from "../storefront";
import { ShopGrid } from "./shop-grid";

export const metadata: Metadata = {
  title: "Shop all | Deskform",
};

type ShopParams = PageProps<"/shop">["searchParams"];

async function ShopCatalog({ searchParams }: { searchParams: ShopParams }) {
  const params = await searchParams;
  const catalog = await readShopCatalog();
  const pairs = Object.entries(params).flatMap(([key, value]) =>
    value === undefined ? [] : [value].flat().map((item) => [key, item]),
  );
  const query = new URLSearchParams(pairs).toString();

  if (!catalog) {
    const retryHref = query ? "/shop?" + query : "/shop";
    return (
      <section className="rounded-card border border-border bg-warm p-5" aria-labelledby="shop-unavailable">
        <div role="status">
          <h2 id="shop-unavailable" className="text-body font-medium">Catalog unavailable</h2>
          <p className="mt-2 text-muted">We couldn’t load the shop catalog.</p>
        </div>
        <a href={retryHref} className="mt-2 inline-flex min-h-11 items-center font-medium text-accent underline underline-offset-4">
          Try again
        </a>
      </section>
    );
  }

  return <ShopGrid catalog={catalog} initialQuery={query} />;
}

export default function Shop({ searchParams }: PageProps<"/shop">) {
  return (
    <>
      <StorefrontHeader page="shop" />
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-site flex-1 px-gutter">
        <header className="pt-10 pb-6 md:pt-14 md:pb-8">
          <h1 className="text-[clamp(2.6rem,5vw,4.75rem)] leading-title font-medium tracking-title">Shop all</h1>
          <p className="mt-3 text-body text-muted">Stands, mats, and organizers for a more considered workspace.</p>
        </header>
        <Suspense fallback={<p role="status" className="rounded-card bg-warm p-5">Loading catalog...</p>}>
          <ShopCatalog searchParams={searchParams} />
        </Suspense>
      </main>
      <StorefrontFooter />
    </>
  );
}
