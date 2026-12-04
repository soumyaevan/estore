import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { readProductDetail } from "@/lib/catalog";
import { ProductGallery, ProductSizes } from "./product-options";

async function ProductDetail({ params }: Pick<PageProps<"/products/[id]">, "params">) {
  const { id } = await params;
  const result = await readProductDetail(id);
  if (result.status === "not-found") notFound();

  if (result.status === "unavailable") {
    return (
      <section className="mt-10 rounded-card bg-warm p-5" aria-labelledby="product-unavailable">
        <div role="status">
          <h1 id="product-unavailable" className="text-section font-medium">Product unavailable</h1>
          <p className="mt-2 text-muted">We couldn’t load this product. Please try again.</p>
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 text-accent">
          <a href={`/products/${id}`} className="inline-flex min-h-11 items-center underline underline-offset-4">Try again</a>
          <Link href="/shop" className="inline-flex min-h-11 items-center underline underline-offset-4">Back to shop</Link>
        </div>
      </section>
    );
  }

  const { product } = result;
  const categoryHref = "/shop?" + new URLSearchParams({ category: product.categorySlug });
  return (
    <>
      <nav aria-label="Breadcrumb" className="my-5 text-sm text-muted">
        <ol className="flex flex-wrap items-baseline gap-x-2">
          <li><Link href="/shop" className="inline-flex min-h-11 items-center hover:underline">Shop all</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href={categoryHref} className="inline-flex min-h-11 items-center hover:underline">{product.categoryName}</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">{product.name}</li>
        </ol>
      </nav>
      <div className="grid items-start gap-8 md:grid-cols-[1.32fr_1fr] md:gap-section">
        <ProductGallery key={product.id} photos={product.photos} />
        <section className="min-w-0" aria-labelledby="product-title">
          <p className="text-overline font-semibold tracking-label text-accent uppercase">{product.categoryName}</p>
          <h1 id="product-title" className="mt-2 text-[clamp(2.5rem,5vw,4.5rem)] leading-title font-medium tracking-title [overflow-wrap:anywhere]">{product.name}</h1>
          <ProductSizes key={product.id} variants={product.variants}>
            {product.description && <p className="max-w-prose text-body leading-body text-muted">{product.description}</p>}
          </ProductSizes>
          {product.specifications && product.specifications.length > 0 && (
            <details open className="mt-6 border-t border-border pt-2">
              <summary className="min-h-11 cursor-pointer py-3 font-medium">Specifications</summary>
              <dl className="space-y-2 pb-2 text-sm">
                {product.specifications.map(({ label, value }, index) => (
                  <div key={index} className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-x-4 [overflow-wrap:anywhere]">
                    <dt>{label}</dt>
                    <dd className="text-muted">{value}</dd>
                  </div>
                ))}
              </dl>
            </details>
          )}
        </section>
      </div>
    </>
  );
}

export default function ProductPage({ params }: PageProps<"/products/[id]">) {
  return (
    <Suspense fallback={<p role="status" className="mt-10 rounded-card bg-warm p-5">Loading product...</p>}>
      <ProductDetail params={params} />
    </Suspense>
  );
}
