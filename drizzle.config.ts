import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

// O drizzle-kit não lê o .env.local sozinho.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  // Ligação direta, sem "pooler", para as migrações.
  dbCredentials: { url: process.env.DATABASE_URL_UNPOOLED! },
});
