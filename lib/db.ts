import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForDb = globalThis as unknown as { db?: PrismaClient };

// One client per process; the small pool suits hosted poolers with low connection limits. Connections are kept for ten
// quiet minutes: opening one to a distant database takes about a second, which a parent would feel on the next tap.
export const db =
  globalForDb.db ?? new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL!, max: 5, idleTimeoutMillis: 10 * 60_000, keepAlive: true }) });

globalForDb.db = db;
