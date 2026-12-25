import { z } from "zod";
import { db } from "@/lib/db";
import { body, fail, ok } from "@/lib/http";
import { NOT_PAIRED } from "@/lib/kiosk";
import { clientIp, isRateLimited } from "@/lib/rate-limit";
import { isPairedTablet } from "@/lib/tablet";
import { maskMobile } from "@/lib/text";

/** Parent names matching what has been typed so far. */
export async function POST(req: Request) {
  if (!(await isPairedTablet(req))) return fail(NOT_PAIRED, 401);
  const input = await body(req, z.object({ q: z.string().trim().min(3).max(100) }));
  if (!input) return fail("Type at least 3 letters of your name.", 400);
  if (await isRateLimited(`search:${clientIp(req)}`, 60_000, 60)) return fail("Please wait a moment and try again.", 429);

  const parents = await db.parent.findMany({
    where: { active: true, name: { contains: input.q, mode: "insensitive" } },
    orderBy: { name: "asc" },
    take: 8,
    select: { id: true, name: true, mobile: true },
  });
  return ok({ parents: parents.map((p) => ({ id: p.id, name: p.name, hint: maskMobile(p.mobile) })) });
}
