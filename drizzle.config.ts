import { mkdirSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

const url = process.env.DATABASE_URL ?? "file:./data/tengear.db";
if (url.startsWith("file:")) mkdirSync("data", { recursive: true });

export default url.startsWith("file:")
  ? defineConfig({ dialect: "sqlite", schema: "./src/db/schema.ts", dbCredentials: { url } })
  : defineConfig({
      dialect: "turso",
      schema: "./src/db/schema.ts",
      dbCredentials: { url, authToken: process.env.DATABASE_AUTH_TOKEN },
    });
