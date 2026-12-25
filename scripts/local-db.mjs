// A PostgreSQL server for development on this PC. Data is kept in .localdb/. Keep this running while you work;
// Ctrl+C stops it. Not for the live server.
import { existsSync } from "node:fs";
import EmbeddedPostgres from "embedded-postgres";

const pg = new EmbeddedPostgres({
  databaseDir: "./.localdb",
  user: "postgres",
  password: "local",
  port: 54330,
  persistent: true,
  initdbFlags: ["--encoding=UTF8", "--locale=C"],
  onLog: () => {},
});

if (!existsSync("./.localdb/PG_VERSION")) await pg.initialise();
await pg.start();
try {
  await pg.createDatabase("b2of");
} catch (error) {
  if (!String(error).includes("already exists")) throw error;
}
console.log("Local database is running. Keep this window open. Press Ctrl+C to stop it.");
setInterval(() => {}, 1 << 30);
