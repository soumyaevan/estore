import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/lib/catalog-schema.ts",
  out: "./drizzle",
});
