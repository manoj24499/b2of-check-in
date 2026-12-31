import { z } from "zod";
import { currentAdmin } from "@/lib/auth";
import { AVATAR_CODES } from "@/lib/avatars";
import { IMPORT_ROW_LIMIT, addContact, editContact, importFamilies, MAX_CONTACTS, removeChild, removeContact, setAvatar } from "@/lib/families";
import { body, fail, ok } from "@/lib/http";
import { parseTable } from "@/lib/text";

const avatarCode = z.enum(AVATAR_CODES as [string, ...string[]]).transform((c) => c as (typeof AVATAR_CODES)[number]);

const addSchema = z.union([
  z.object({ csv: z.string().min(1).max(200_000) }),
  z.object({ row: z.array(z.string().max(100)).min(3).max(1 + 2 * MAX_CONTACTS), avatar: avatarCode.optional() }),
  z.object({ avatar: z.object({ childId: z.string().min(1).max(40), code: avatarCode }) }),
  z.object({ contact: z.object({ childId: z.string().min(1).max(40), name: z.string().max(100), mobile: z.string().max(30) }) }),
]);

export async function POST(req: Request) {
  if (!(await currentAdmin())) return fail("Please sign in again.", 401);
  const input = await body(req, addSchema);
  if (!input) return fail("Invalid or too large input.", 400);
  if ("contact" in input) {
    const { childId, name, mobile } = input.contact;
    const problem = await addContact(childId, name, mobile);
    return problem ? fail(problem, 400) : ok();
  }
  if (!("csv" in input) && !("row" in input)) {
    await setAvatar(input.avatar.childId, input.avatar.code);
    return ok();
  }
  const rows = "csv" in input ? parseTable(input.csv) : [input.row];
  if (rows.length > IMPORT_ROW_LIMIT) return fail(`Import at most ${IMPORT_ROW_LIMIT} rows at a time.`, 400);
  return ok(await importFamilies(rows, "row" in input ? input.avatar : undefined));
}

const editSchema = z.object({ parentId: z.string().min(1).max(40), name: z.string().max(100), mobile: z.string().max(30) });

export async function PATCH(req: Request) {
  if (!(await currentAdmin())) return fail("Please sign in again.", 401);
  const input = await body(req, editSchema);
  if (!input) return fail("Invalid request.", 400);
  const problem = await editContact(input.parentId, input.name, input.mobile);
  return problem ? fail(problem, 400) : ok();
}

const removeSchema = z.union([
  z.object({ kind: z.literal("child"), id: z.string().min(1).max(40) }),
  z.object({ kind: z.literal("contact"), parentId: z.string().min(1).max(40), childId: z.string().min(1).max(40) }),
]);

export async function DELETE(req: Request) {
  if (!(await currentAdmin())) return fail("Please sign in again.", 401);
  const input = await body(req, removeSchema);
  if (!input) return fail("Invalid request.", 400);
  if (input.kind === "child") {
    await removeChild(input.id);
    return ok();
  }
  const problem = await removeContact(input.parentId, input.childId);
  return problem ? fail(problem, 400) : ok();
}
