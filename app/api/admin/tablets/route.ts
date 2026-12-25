import { z } from "zod";
import { currentAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { body, fail, ok } from "@/lib/http";
import { PAIRING_TTL_MS, newPairingCode, pairingHash } from "@/lib/tablet";

export async function POST(req: Request) {
  if (!(await currentAdmin())) return fail("Please sign in again.", 401);
  const input = await body(req, z.object({ name: z.string().trim().min(1).max(60) }));
  if (!input) return fail("Give the tablet a name.", 400);
  const code = newPairingCode();
  await db.tablet.create({
    data: { name: input.name, pairingCodeHash: pairingHash(code), pairingExpiresAt: new Date(Date.now() + PAIRING_TTL_MS) },
  });
  return ok({ code });
}

export async function DELETE(req: Request) {
  if (!(await currentAdmin())) return fail("Please sign in again.", 401);
  const input = await body(req, z.object({ id: z.string().min(1).max(40) }));
  if (!input) return fail("Invalid request.", 400);
  await db.tablet.deleteMany({ where: { id: input.id } });
  return ok();
}
