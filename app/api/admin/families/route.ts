import { z } from "zod";
import { currentAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { IMPORT_ROW_LIMIT, importFamilies, removeParent } from "@/lib/families";
import { body, fail, ok } from "@/lib/http";
import { parseTable } from "@/lib/text";

const addSchema = z.union([
  z.object({ csv: z.string().min(1).max(200_000) }),
  z.object({ row: z.array(z.string().max(100)).min(3).max(5) }),
]);

export async function POST(req: Request) {
  if (!(await currentAdmin())) return fail("Please sign in again.", 401);
  const input = await body(req, addSchema);
  if (!input) return fail("Invalid or too large input.", 400);
  const rows = "csv" in input ? parseTable(input.csv) : [input.row];
  if (rows.length > IMPORT_ROW_LIMIT) return fail(`Import at most ${IMPORT_ROW_LIMIT} rows at a time.`, 400);
  return ok(await importFamilies(rows));
}

/** Removing only switches the record off, so past visits stay in the history. */
export async function DELETE(req: Request) {
  if (!(await currentAdmin())) return fail("Please sign in again.", 401);
  const input = await body(req, z.object({ kind: z.enum(["parent", "child"]), id: z.string().min(1).max(40) }));
  if (!input) return fail("Invalid request.", 400);
  const change = { where: { id: input.id }, data: { active: false } };
  if (input.kind === "parent") await removeParent(input.id);
  else await db.child.updateMany(change);
  return ok();
}
