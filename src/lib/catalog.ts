import "server-only";
import { and, count, eq, min } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import { categories, products, sizeVariants } from "./catalog-schema";

let db: ReturnType<typeof drizzle> | undefined;

export async function readHomepageCatalog() {
  const url = process.env.DATABASE_URL;

  if (!url) {
    console.error("Homepage catalog unavailable: DATABASE_URL is missing.");
    return null;
  }

  try {
    db ??= drizzle({ connection: { url, prepare: false, connect_timeout: 5 } });

    const [activeCategories, featuredProducts] = await Promise.all([
      db.select({ id: categories.id, name: categories.name })
        .from(categories)
        .where(eq(categories.active, true))
        .orderBy(categories.id),
      db.select({
        id: products.id,
        name: products.name,
        categoryName: categories.name,
        coverPath: products.coverPath,
        coverAlt: products.coverAlt,
        variantCount: count(sizeVariants.id),
        priceMinor: min(sizeVariants.priceMinor).mapWith(Number),
      })
        .from(products)
        .innerJoin(categories, eq(products.categoryId, categories.id))
        .innerJoin(sizeVariants, eq(sizeVariants.productId, products.id))
        .where(and(eq(products.active, true), eq(products.featured, true), eq(categories.active, true)))
        .groupBy(products.id, categories.id)
        .orderBy(products.createdAt, products.id),
    ]);

    return { categories: activeCategories, products: featuredProducts };
  } catch {
    console.error("Homepage catalog query failed.");
    return null;
  }
}
