import Link from "next/link";

export function StorefrontHeader({ page }: { page: "home" | "shop" | "product" }) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-20 focus:rounded-card focus:bg-surface focus:px-4 focus:py-3">
        Skip to content
      </a>
      <header className="border-b border-border">
        <div className="mx-auto grid min-h-16 w-full max-w-site grid-cols-[1fr_auto] items-center gap-3 px-gutter md:grid-cols-[1fr_auto_1fr]">
          <Link href="/" aria-label="Deskform home" aria-current={page === "home" ? "page" : undefined} className="inline-flex w-fit items-center gap-2 text-xl leading-none font-semibold tracking-title">
            <span aria-hidden="true" className="grid size-8 place-items-center rounded-card bg-accent text-accent-ink">
              <span className="relative w-4 border-t-2 after:absolute after:inset-x-0.5 after:top-0 after:h-2 after:border-x after:border-b" />
            </span>
            deskform.
          </Link>
          <nav aria-label="Main" className="flex gap-4 text-sm">
            <a href="/shop" aria-current={page === "shop" ? "page" : undefined} className="inline-flex min-h-11 items-center hover:underline underline-offset-4 aria-[current=page]:underline">
              Shop all
            </a>
            <Link href={page === "home" ? "#categories" : "/#categories"} className="inline-flex min-h-11 items-center hover:underline hover:underline-offset-4">
              Categories
            </Link>
          </nav>
        </div>
      </header>
    </>
  );
}

export function StorefrontFooter() {
  return (
    <footer className="mt-section border-t border-border">
      <div className="mx-auto flex w-full max-w-site flex-wrap items-center justify-between gap-4 px-gutter py-6 text-sm">
        <Link href="/" className="text-lg font-semibold tracking-title">deskform.</Link>
        <p className="text-muted">Shipping within Norway · NOK</p>
      </div>
    </footer>
  );
}
