import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function create() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set. See .env.example.");
  // The local PGlite server multiplexes every connection onto one session; one connection keeps it reliable.
  const local = /@(127\.0\.0\.1|localhost):5433\//.test(connectionString);
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString, ...(local ? { max: 1 } : {}) }),
    // Prisma's defaults (2 s to get a connection, 5 s to finish) are shorter than a fresh TLS connection to a
    // far-away or just-woken Neon database, which made good uploads fail at the last step.
    transactionOptions: { maxWait: 10_000, timeout: 20_000 },
  });
}

export const db = globalForPrisma.prisma ?? create();
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
