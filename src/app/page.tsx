import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { readHomepageCatalog } from "@/lib/catalog";

const sectionHeading = "text-section leading-title font-medium tracking-title";
const nokAmount = new Intl.NumberFormat("nb-NO", { maximumFractionDigits: 2 });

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
              <li
                key={category.id}
                className="rounded-card bg-olive p-5 text-body font-medium [&:nth-child(3n+2)]:bg-warm [&:nth-child(3n)]:bg-oak"
              >
                {category.name}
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
          <ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
            {catalog.products.map((product) => (
              <li key={product.id} className="min-w-0">
                <article>
                  <div className="relative aspect-[1.04] overflow-hidden rounded-card bg-warm">
                    <Image
                      src={product.coverPath}
                      alt={product.coverAlt}
                      fill
                      sizes="(min-width: 768px) 25vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="grid gap-1 py-3">
                    <p className="text-sm text-muted">{product.categoryName}</p>
                    <h3 className="text-body font-medium">{product.name}</h3>
                    <p className="text-sm text-muted tabular-nums">
                      {product.variantCount > 1 ? "From " : ""}
                      {nokAmount.format(product.priceMinor / 100)} kr
                    </p>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export default function Home() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-20 focus:rounded-card focus:bg-surface focus:px-4 focus:py-3">
        Skip to content
      </a>
      <header className="border-b border-border">
        <div className="mx-auto grid min-h-16 w-full max-w-site grid-cols-[1fr_auto] items-center gap-3 px-gutter md:grid-cols-[1fr_auto_1fr]">
          <Link href="/" aria-label="Deskform home" aria-current="page" className="inline-flex w-fit items-center gap-2 text-xl leading-none font-semibold tracking-title">
            <span aria-hidden="true" className="grid size-8 place-items-center rounded-card bg-accent text-accent-ink">
              <span className="relative w-4 border-t-2 after:absolute after:inset-x-0.5 after:top-0 after:h-2 after:border-x after:border-b" />
            </span>
            deskform.
          </Link>
          <nav aria-label="Main">
            <a href="#categories" className="inline-flex min-h-11 items-center text-sm hover:underline hover:underline-offset-4">Categories</a>
          </nav>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-site flex-1 px-gutter">
        <section aria-labelledby="homepage-heading" className="mt-6 grid overflow-hidden rounded-card bg-warm md:grid-cols-[minmax(0,.86fr)_minmax(0,1.14fr)]">
          <div className="flex flex-col items-start justify-center px-hero-inset py-10 md:min-h-[clamp(25rem,37vw,37rem)]">
            <p className="text-overline font-semibold tracking-label text-accent uppercase">Workspace essentials</p>
            <h1 id="homepage-heading" className="mt-5 max-w-[9ch] text-hero leading-title font-medium tracking-title">Make room for good work.</h1>
            <p className="mt-5 max-w-[34ch] text-body leading-body text-muted">
              Oak stands, soft desk mats, and simple organizers for the things you reach for every day.
            </p>
            <button type="button" disabled className="mt-8 min-h-11 rounded-card border border-accent/25 bg-olive px-5 py-3 text-sm font-medium text-accent">
              Shop all <span className="font-normal">· Coming soon</span>
            </button>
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

      <footer className="mt-section border-t border-border">
        <div className="mx-auto flex w-full max-w-site flex-wrap items-center justify-between gap-4 px-gutter py-6 text-sm">
          <Link href="/" className="text-lg font-semibold tracking-title">deskform.</Link>
          <p className="text-muted">Shipping within Norway · NOK</p>
        </div>
      </footer>
    </>
  );
}
