import "server-only";
import { and, asc, count, DrizzleQueryError, eq, gt, min, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { categories, products, sizeVariants } from "./catalog-schema";

let db: ReturnType<typeof drizzle> | undefined;

function getCatalogDb(url: string) {
  return db ??= drizzle(postgres(url, { prepare: false, connect_timeout: 5 }));
}

const publicProduct = and(eq(products.active, true), eq(categories.active, true));
const productIdPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

const riserPhotos = [
  { path: "/deskform/riser-grain.webp", alt: "Close view of the block leg and oak grain" },
  { path: "/deskform/riser-in-use.webp", alt: "Monitor and keyboard arranged around the oak riser" },
];

function productPhotos(product: { id: string; coverPath: string; coverAlt: string }) {
  return [
    { path: product.coverPath, alt: product.coverAlt },
    ...(product.id === "e7700002-0000-4000-8000-000000000001" ? riserPhotos : []),
  ];
}

function isUnavailable(error: unknown) {
  const cause = error instanceof DrizzleQueryError ? error.cause : error;
  if (!(cause instanceof Error) || !("code" in cause) || typeof cause.code !== "string") {
    return false;
  }
  return cause.code.startsWith("08") || cause.code.startsWith("28") || [
    "ERR_INVALID_URL", "CONNECT_TIMEOUT", "CONNECTION_CLOSED", "CONNECTION_DESTROYED",
    "CONNECTION_ENDED", "ECONNREFUSED", "ECONNRESET", "ETIMEDOUT", "EHOSTUNREACH",
    "ENETUNREACH", "ENOTFOUND", "EAI_AGAIN", "57P01", "57P02", "57P03", "53300",
  ].includes(cause.code);
}

async function readCatalog(view: "homepage" | "shop") {
  const url = process.env.DATABASE_URL;

  if (!url) {
    console.error("Catalog unavailable: DATABASE_URL is missing.");
    return null;
  }

  try {
    const db = getCatalogDb(url);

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
          publicProduct,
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

export async function readProductDetail(id: string) {
  if (!productIdPattern.test(id)) return { status: "not-found" } as const;

  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("Catalog unavailable: DATABASE_URL is missing.");
    return { status: "unavailable" } as const;
  }

  try {
    const rows = await getCatalogDb(url)
      .select({
        product: {
          id: products.id,
          name: products.name,
          categoryName: categories.name,
          categorySlug: categories.slug,
          coverPath: products.coverPath,
          coverAlt: products.coverAlt,
          description: products.description,
          specifications: products.specifications,
        },
        variant: {
          id: sizeVariants.id,
          label: sizeVariants.label,
          priceMinor: sizeVariants.priceMinor,
          dimensions: sizeVariants.dimensions,
          available: sql<boolean>`${gt(sizeVariants.stockOnHand, 0)}`,
        },
      })
      .from(products)
      .innerJoin(categories, eq(products.categoryId, categories.id))
      .innerJoin(sizeVariants, eq(sizeVariants.productId, products.id))
      .where(and(eq(products.id, id), publicProduct))
      .orderBy(asc(sizeVariants.priceMinor), asc(sizeVariants.label), asc(sizeVariants.id));

    const first = rows[0];
    if (!first) return { status: "not-found" } as const;

    const { id: productId, name, categoryName, categorySlug, description, specifications } = first.product;
    return {
      status: "found",
      product: {
        id: productId,
        name,
        categoryName,
        categorySlug,
        description,
        specifications,
        photos: productPhotos(first.product),
        variants: [first.variant, ...rows.slice(1).map(({ variant }) => variant)] as const,
      },
    } as const;
  } catch (error) {
    if (!isUnavailable(error)) throw error;
    console.error("Product catalog unavailable.");
    return { status: "unavailable" } as const;
  }
}
