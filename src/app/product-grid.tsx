import Image from "next/image";

type ProductCard = {
  id: string;
  name: string;
  categoryName: string;
  coverPath: string;
  coverAlt: string;
  variantCount: number;
  priceMinor: number;
};

const nokAmount = new Intl.NumberFormat("nb-NO", { maximumFractionDigits: 2 });

export function ProductGrid({ products }: { products: ProductCard[] }) {
  return (
    <ul aria-label="Products" className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
      {products.map((product) => (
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
  );
}
