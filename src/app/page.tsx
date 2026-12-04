import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { readHomepageCatalog } from "@/lib/catalog";
import { ProductGrid } from "./product-grid";
import { StorefrontFooter, StorefrontHeader } from "./storefront";

const sectionHeading = "text-section leading-title font-medium tracking-title";

async function CatalogSections() {
  await connection();
  const catalog = await readHomepageCatalog();

  if (!catalog) {
    return (
      <div className="rounded-card border border-border bg-warm p-5" role="status">
        <h2 className={sectionHeading}>Catalog unavailable</h2>
        <p className="mt-3 text-muted">We couldn’t load the catalog. Refresh the page to try again.</p>
      </div>
    );
  }

  return (
    <>
      <section aria-labelledby="categories-heading">
        <h2 id="categories-heading" className={sectionHeading}>Shop by category</h2>
        {catalog.categories.length === 0 ? (
          <p className="mt-4 text-muted">No categories are available yet.</p>
        ) : (
          <ul className="mt-5 grid gap-2 sm:grid-cols-3 sm:gap-4">
            {catalog.categories.map((category) => (
              <li key={category.id} className="rounded-card bg-olive [&:nth-child(3n+2)]:bg-warm [&:nth-child(3n)]:bg-oak">
                <Link
                  href={{ pathname: "/shop", query: { category: category.slug } }}
                  className="block rounded-card p-5 text-body font-medium hover:underline hover:underline-offset-4"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="featured-heading" className="mt-section">
        <h2 id="featured-heading" className={sectionHeading}>Featured products</h2>
        {catalog.products.length === 0 ? (
          <p className="mt-4 text-muted">No products are featured right now.</p>
        ) : (
          <ProductGrid products={catalog.products} />
        )}
      </section>
    </>
  );
}

export default function Home() {
  return (
    <>
      <StorefrontHeader page="home" />

      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-site flex-1 px-gutter">
        <section aria-labelledby="homepage-heading" className="mt-6 grid overflow-hidden rounded-card bg-warm md:grid-cols-[minmax(0,.86fr)_minmax(0,1.14fr)]">
          <div className="flex flex-col items-start justify-center px-hero-inset py-10 md:min-h-[clamp(25rem,37vw,37rem)]">
            <p className="text-overline font-semibold tracking-label text-accent uppercase">Workspace essentials</p>
            <h1 id="homepage-heading" className="mt-5 max-w-[9ch] text-hero leading-title font-medium tracking-title">Make room for good work.</h1>
            <p className="mt-5 max-w-[34ch] text-body leading-body text-muted">
              Oak stands, soft desk mats, and simple organizers for the things you reach for every day.
            </p>
            <Link href="/shop" className="mt-8 inline-flex min-h-11 items-center rounded-card bg-accent px-5 py-3 text-sm font-medium text-accent-ink hover:brightness-90">
              Shop all
            </Link>
          </div>
          <div className="relative aspect-[1.35] md:aspect-auto">
            <Image
              src="/deskform/workspace.webp"
              alt="Light oak desk with a monitor riser, olive desk mat, and cream keyboard in the afternoon sun"
              fill
              preload
              sizes="(min-width: 768px) 55vw, 100vw"
              className="object-cover"
            />
          </div>
        </section>

        <div id="categories" className="mt-section scroll-mt-4">
          <Suspense fallback={(
            <div className="rounded-card bg-warm p-5" role="status">
              Loading catalog...
            </div>
          )}>
            <CatalogSections />
          </Suspense>
        </div>
      </main>

      <StorefrontFooter />
    </>
  );
}
