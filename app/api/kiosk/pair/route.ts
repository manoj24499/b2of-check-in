import { z } from "zod";
import { db } from "@/lib/db";
import { body, fail, ok } from "@/lib/http";
import { clientIp, isRateLimited } from "@/lib/rate-limit";
import { newTabletToken, pairingHash } from "@/lib/tablet";

/** Exchanges the one-time pairing code for the token the tablet keeps. */
export async function POST(req: Request) {
  if (await isRateLimited(`pair:${clientIp(req)}`, 15 * 60_000, 10)) return fail("Too many attempts. Please wait a few minutes.", 429);
  const input = await body(req, z.object({ code: z.string().min(4).max(40) }));
  if (!input) return fail("Enter the pairing code.", 400);

  const { token, hash } = newTabletToken();
  // One conditional update, so a code can't be claimed twice.
  const claimed = await db.tablet.updateMany({
    where: { pairingCodeHash: pairingHash(input.code), pairingExpiresAt: { gt: new Date() }, tokenHash: null },
    data: { tokenHash: hash, pairingCodeHash: null, pairingExpiresAt: null, lastUsedAt: new Date() },
  });
  if (claimed.count !== 1) return fail("That code isn't valid or has expired. Make a new one in Admin, Tablets.", 400);
  return ok({ token });
}
