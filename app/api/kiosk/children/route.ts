import { z } from "zod";
import { body, fail, ok } from "@/lib/http";
import { NOT_PAIRED } from "@/lib/kiosk";
import { isPairedTablet } from "@/lib/tablet";
import { childrenOfParent } from "@/lib/visits";

export async function POST(req: Request) {
  if (!(await isPairedTablet(req))) return fail(NOT_PAIRED, 401);
  const input = await body(req, z.object({ parentId: z.string().min(1).max(40) }));
  if (!input) return fail("Invalid request.", 400);
  return ok({ children: await childrenOfParent(input.parentId) });
}
