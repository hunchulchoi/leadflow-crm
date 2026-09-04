import "dotenv/config";
import { defineConfig, env } from "prisma/config";

const databaseUrl = new URL(env("DATABASE_URL"));
if (process.env.DB_HOST) databaseUrl.hostname = process.env.DB_HOST;
if (process.env.DB_PORT) databaseUrl.port = process.env.DB_PORT;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: databaseUrl.toString(),
  },
});
