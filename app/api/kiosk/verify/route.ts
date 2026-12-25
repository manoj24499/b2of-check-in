import { z } from "zod";
import { body, fail, ok } from "@/lib/http";
import { NOT_PAIRED } from "@/lib/kiosk";
import { consumeOtp } from "@/lib/otp";
import { clientIp, isRateLimited } from "@/lib/rate-limit";
import { isPairedTablet } from "@/lib/tablet";
import { applyVisit } from "@/lib/visits";

export async function POST(req: Request) {
  if (!(await isPairedTablet(req))) return fail(NOT_PAIRED, 401);
  const input = await body(req, z.object({ otpId: z.string().min(1).max(40), code: z.string().regex(/^\d{6}$/) }));
  if (!input) return fail("Enter the 6 digit code.", 400);
  if (await isRateLimited(`verify:${clientIp(req)}`, 60_000, 30)) return fail("Please wait a moment and try again.", 429);

  const result = await consumeOtp(input.otpId, input.code);
  if (!result.ok) return fail(result.error, 400, { expired: result.expired });
  const count = await applyVisit(result.action, result.childIds, result.parent.name);
  return ok({ action: result.action, count });
}
