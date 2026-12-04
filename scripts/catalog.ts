import { existsSync } from "node:fs";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { categories, products, sizeVariants } from "../src/lib/catalog-schema";

const stands = "e7700001-0000-4000-8000-000000000001";
const deskMats = "e7700001-0000-4000-8000-000000000002";
const organizers = "e7700001-0000-4000-8000-000000000003";
const riser = "e7700002-0000-4000-8000-000000000001";
const mat = "e7700002-0000-4000-8000-000000000002";
const tray = "e7700002-0000-4000-8000-000000000003";
const stand = "e7700002-0000-4000-8000-000000000004";

async function seedCatalog(db: ReturnType<typeof drizzle>) {
  await db.transaction(async (tx) => {
    await tx.insert(categories).values([
      { id: stands, name: "Stands", slug: "stands" },
      { id: deskMats, name: "Desk mats", slug: "desk-mats" },
      { id: organizers, name: "Organizers", slug: "organizers" },
    ]).onConflictDoNothing({ target: categories.id });

    await tx.insert(products).values([
      {
        id: riser, categoryId: stands, name: "Oak Monitor Riser", featured: true,
        coverPath: "/deskform/riser.webp", coverAlt: "Solid oak monitor riser with two block legs",
        description: "Lift your monitor and make space for a keyboard underneath. Made from solid light oak with a matte oil finish.",
        specifications: [
          { label: "Material", value: "Solid oak" },
          { label: "Finish", value: "Matte oil" },
          { label: "Care", value: "Wipe with a soft, dry cloth." },
        ],
      },
      {
        id: mat, categoryId: deskMats, name: "Felt Desk Mat", featured: true,
        coverPath: "/deskform/mat.webp", coverAlt: "Olive felt desk mat with a cream keyboard",
        description: "A soft felt surface that defines space for a keyboard and mouse.",
        specifications: [
          { label: "Material", value: "Felt" },
          { label: "Color", value: "Olive" },
        ],
      },
      {
        id: tray, categoryId: organizers, name: "Oak Catchall Tray", featured: true,
        coverPath: "/deskform/tray.webp", coverAlt: "Carved oak tray with two shallow compartments",
        description: "Keep small desk essentials together in two shallow compartments.",
        specifications: [
          { label: "Material", value: "Oak" },
          { label: "Compartments", value: "Two" },
        ],
      },
      {
        id: stand, categoryId: stands, name: "Arc Laptop Stand", featured: true,
        coverPath: "/deskform/stand.webp", coverAlt: "Charcoal steel laptop stand on a warm off-white surface",
        description: "Lift your laptop off the desk with a curved steel stand.",
        specifications: [
          { label: "Material", value: "Steel" },
          { label: "Color", value: "Charcoal" },
        ],
      },
    ]).onConflictDoUpdate({
      target: products.id,
      set: {
        description: sql`coalesce(${products.description}, excluded.description)`,
        specifications: sql`coalesce(${products.specifications}, excluded.specifications)`,
      },
      setWhere: sql`${products.description} is null or ${products.specifications} is null`,
    });

    await tx.insert(sizeVariants).values([
      { productId: riser, label: "Small", priceMinor: 64900, stockOnHand: 6, dimensions: "50 × 22 × 9 cm" },
      { productId: riser, label: "Medium", priceMinor: 74900, stockOnHand: 4, dimensions: "65 × 22 × 9 cm" },
      { productId: riser, label: "Large", priceMinor: 84900, stockOnHand: 0 },
      { productId: mat, label: "Small", priceMinor: 34900, stockOnHand: 8 },
      { productId: mat, label: "Large", priceMinor: 44900, stockOnHand: 5 },
      { productId: tray, label: "Standard", priceMinor: 27900, stockOnHand: 10 },
      { productId: stand, label: "Standard", priceMinor: 44900, stockOnHand: 7 },
    ]).onConflictDoUpdate({
      target: [sizeVariants.productId, sizeVariants.label],
      set: { dimensions: sql`excluded.dimensions` },
      setWhere: sql`${sizeVariants.dimensions} is null and excluded.dimensions is not null`,
    });
  });
}

async function run() {
  const action = process.argv[2];
  if (action !== "migrate" && action !== "seed") {
    throw new Error("Use npm run db:migrate or npm run db:seed.");
  }

  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const url = process.env.DATABASE_URL;

  if (!url) {
    console.error("Set DATABASE_URL for the intended database before running a catalog command.");
    process.exitCode = 1;
    return;
  }

  const client = postgres(url, { max: 1, prepare: false, connect_timeout: 5, onnotice: () => {} });
  const db = drizzle(client);

  try {
    if (action === "migrate") {
      await migrate(db, { migrationsFolder: "drizzle" });
      console.log("Catalog migrations applied.");
    } else {
      await seedCatalog(db);
      console.log("Demo catalog seed applied.");
    }
  } finally {
    await client.end({ timeout: 5 });
  }
}

run().catch(() => {
  console.error("Catalog command failed. Check the database connection, permissions, and migration state.");
  process.exitCode = 1;
});
