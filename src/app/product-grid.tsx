import Image from "next/image";
import Link from "next/link";
import { formatCatalogPrice } from "@/lib/catalog-price";

type ProductCard = {
  id: string;
  name: string;
  categoryName: string;
  coverPath: string;
  coverAlt: string;
  variantCount: number;
  priceMinor: number;
};

export function ProductGrid({ products }: { products: ProductCard[] }) {
  return (
    <ul aria-label="Products" className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
      {products.map((product) => (
        <li key={product.id} className="min-w-0">
          <article>
            <Link href={`/products/${product.id}`} aria-label={product.name} className="group block rounded-card">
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
                <h3 className="text-body font-medium group-hover:underline">{product.name}</h3>
                <p className="text-sm text-muted tabular-nums">
                  {product.variantCount > 1 ? "From " : ""}
                  {formatCatalogPrice(product.priceMinor)}
                </p>
              </div>
            </Link>
          </article>
        </li>
      ))}
    </ul>
  );
}
