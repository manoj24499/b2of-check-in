import { z } from "zod";
import { currentAdmin } from "@/lib/auth";
import { body, fail, ok } from "@/lib/http";
import { applyVisit } from "@/lib/visits";

/** Staff check a child in or out by hand, e.g. when the parent's text message doesn't arrive. */
export async function POST(req: Request) {
  const admin = await currentAdmin();
  if (!admin) return fail("Please sign in again.", 401);
  const input = await body(req, z.object({ childId: z.string().min(1).max(40), action: z.enum(["CHECK_IN", "CHECK_OUT"]) }));
  if (!input) return fail("Invalid request.", 400);
  return ok({ changed: await applyVisit(input.action, [input.childId], `Staff: ${admin.name}`) });
}
