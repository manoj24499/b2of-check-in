/** Made-up families for testing: `npm run seed`. Safe to run twice. Refuses to touch a database that isn't local. */
import "dotenv/config";
import { db } from "../lib/db";
import { importFamilies } from "../lib/families";

// parent, mobile, child, second parent, second mobile
const ROWS = [
  ["Priya Sharma", "9000000001", "Aarav Sharma", "Rahul Sharma", "9000000002"],
  ["Priya Sharma", "9000000001", "Diya Sharma", "Rahul Sharma", "9000000002"],
  ["Meena Iyer", "9000000003", "Kavya Iyer"],
  ["John Mathew", "9000000004", "Ethan Mathew", "Sara Mathew", "9000000005"],
  ["Fatima Khan", "9000000006", "Zara Khan"],
  ["Fatima Khan", "9000000006", "Imran Khan"],
  ["Lakshmi Narayan", "9000000007", "Arjun Narayan"],
];

async function main() {
  const host = new URL(process.env.DATABASE_URL ?? "").hostname;
  if (!["localhost", "127.0.0.1"].includes(host)) throw new Error("Sample data is only for a local database.");
  console.log(await importFamilies(ROWS));
}

main()
  .catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
