import "server-only";
import { and, count, DrizzleQueryError, eq, min } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { categories, products, sizeVariants } from "./catalog-schema";

let db: ReturnType<typeof drizzle> | undefined;

async function readCatalog(view: "homepage" | "shop") {
  const url = process.env.DATABASE_URL;

  if (!url) {
    console.error("Catalog unavailable: DATABASE_URL is missing.");
    return null;
  }

  try {
    db ??= drizzle(postgres(url, { prepare: false, connect_timeout: 5 }));

    const [activeCategories, visibleProducts] = await Promise.all([
      db.select({ id: categories.id, name: categories.name, slug: categories.slug })
        .from(categories)
        .where(eq(categories.active, true))
        .orderBy(categories.id),
      db.select({
        id: products.id,
        name: products.name,
        categoryName: categories.name,
        categorySlug: categories.slug,
        coverPath: products.coverPath,
        coverAlt: products.coverAlt,
        createdAt: products.createdAt,
        variantCount: count(sizeVariants.id),
        priceMinor: min(sizeVariants.priceMinor).mapWith(Number),
      })
        .from(products)
        .innerJoin(categories, eq(products.categoryId, categories.id))
        .innerJoin(sizeVariants, eq(sizeVariants.productId, products.id))
        .where(and(
          eq(products.active, true),
          eq(categories.active, true),
          view === "homepage" ? eq(products.featured, true) : undefined,
        ))
        .groupBy(products.id, categories.id)
        .orderBy(products.createdAt, products.id),
    ]);

    return { categories: activeCategories, products: visibleProducts };
  } catch (error) {
    if (error instanceof DrizzleQueryError ||
      (error instanceof TypeError && "code" in error && error.code === "ERR_INVALID_URL")) {
      console.error("Catalog query failed.");
      return null;
    }
    throw error;
  }
}

export function readHomepageCatalog() {
  return readCatalog("homepage");
}

export async function readShopCatalog() {
  const catalog = await readCatalog("shop");
  if (!catalog) return null;

  return {
    categories: catalog.categories,
    products: catalog.products.map(({ createdAt, ...product }) => ({
      ...product,
      createdAt: createdAt.toISOString(),
    })),
  };
}
