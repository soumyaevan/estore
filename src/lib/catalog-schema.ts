import { sql } from "drizzle-orm";
import { boolean, check, integer, jsonb, pgTable, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";

type ProductSpecification = { label: string; value: string };

export const categories = pgTable("categories", {
  id: uuid().primaryKey().defaultRandom(),
  name: text().notNull(),
  slug: text().notNull().unique(),
  active: boolean().notNull().default(true),
});

export const products = pgTable("products", {
  id: uuid().primaryKey().defaultRandom(),
  categoryId: uuid("category_id").notNull().references(() => categories.id),
  name: text().notNull(),
  active: boolean().notNull().default(true),
  featured: boolean().notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  coverPath: text("cover_path").notNull(),
  coverAlt: text("cover_alt").notNull(),
  description: text(),
  specifications: jsonb().$type<ProductSpecification[]>(),
});

export const sizeVariants = pgTable("size_variants", {
  id: uuid().primaryKey().defaultRandom(),
  productId: uuid("product_id").notNull().references(() => products.id),
  label: text().notNull(),
  dimensions: text(),
  priceMinor: integer("price_minor").notNull(),
  stockOnHand: integer("stock_on_hand").notNull(),
}, (table) => [
  unique("size_variants_product_label_unique").on(table.productId, table.label),
  check("size_variants_price_nonnegative", sql`${table.priceMinor} >= 0`),
  check("size_variants_stock_nonnegative", sql`${table.stockOnHand} >= 0`),
]);
