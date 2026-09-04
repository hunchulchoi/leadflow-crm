import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient(): PrismaClient {
  const configuredUrl = process.env.DATABASE_URL;
  if (!configuredUrl) {
    throw new Error("DATABASE_URL is required to initialize Prisma Client");
  }

  const databaseUrl = new URL(configuredUrl);
  if (process.env.DB_HOST) databaseUrl.hostname = process.env.DB_HOST;
  if (process.env.DB_PORT) databaseUrl.port = process.env.DB_PORT;

  const adapter = new PrismaPg({ connectionString: databaseUrl.toString() });
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
