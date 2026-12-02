import { existsSync } from "node:fs";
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
      },
      {
        id: mat, categoryId: deskMats, name: "Felt Desk Mat", featured: true,
        coverPath: "/deskform/mat.webp", coverAlt: "Olive felt desk mat with a cream keyboard",
      },
      {
        id: tray, categoryId: organizers, name: "Oak Catchall Tray", featured: true,
        coverPath: "/deskform/tray.webp", coverAlt: "Carved oak tray with two shallow compartments",
      },
      {
        id: stand, categoryId: stands, name: "Arc Laptop Stand", featured: true,
        coverPath: "/deskform/stand.webp", coverAlt: "Charcoal steel laptop stand on a warm off-white surface",
      },
    ]).onConflictDoNothing({ target: products.id });

    await tx.insert(sizeVariants).values([
      { productId: riser, label: "Small", priceMinor: 64900, stockOnHand: 6 },
      { productId: riser, label: "Medium", priceMinor: 74900, stockOnHand: 4 },
      { productId: riser, label: "Large", priceMinor: 84900, stockOnHand: 0 },
      { productId: mat, label: "Small", priceMinor: 34900, stockOnHand: 8 },
      { productId: mat, label: "Large", priceMinor: 44900, stockOnHand: 5 },
      { productId: tray, label: "Standard", priceMinor: 27900, stockOnHand: 10 },
      { productId: stand, label: "Standard", priceMinor: 44900, stockOnHand: 7 },
    ]).onConflictDoNothing({ target: [sizeVariants.productId, sizeVariants.label] });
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
