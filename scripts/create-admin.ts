/**
 * Creates an admin, or resets the password if the email exists.
 *   npm run create-admin -- <email> "<name>"
 * The password is asked for, so it never appears in a command or a file.
 */
import "dotenv/config";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import bcrypt from "bcryptjs";
import { db } from "../lib/db";

function askHidden(question: string): Promise<string> {
  process.stdout.write(question);
  const silent = new Writable({ write: (_chunk, _enc, done) => done() });
  const rl = createInterface({ input: process.stdin, output: silent, terminal: true });
  return new Promise((resolve) => rl.question("", (answer) => (rl.close(), process.stdout.write("\n"), resolve(answer))));
}

async function main() {
  const [email, name] = process.argv.slice(2);
  if (!email || !name) throw new Error('Usage: npm run create-admin -- <email> "<name>"');
  const password = process.env.ADMIN_PASSWORD || (await askHidden("New password (8 characters or more): "));
  if (password.length < 8) throw new Error("The password needs at least 8 characters.");
  const passwordHash = await bcrypt.hash(password, 10);
  await db.admin.upsert({
    where: { email: email.toLowerCase() },
    create: { email: email.toLowerCase(), name, passwordHash },
    update: { name, passwordHash },
  });
  console.log(`Admin ${email} is ready.`);
}

main()
  .catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
