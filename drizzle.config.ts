import type { Config } from "drizzle-kit";

const config = {
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "postgres://postgres:postgres@localhost:5432/journeyplay"
  },
  verbose: true,
  strict: true
};

export default config;