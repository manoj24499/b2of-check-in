import { z } from "zod";
import { db } from "@/lib/db";
import { body, fail, ok } from "@/lib/http";
import { NOT_PAIRED } from "@/lib/kiosk";
import { createOtp } from "@/lib/otp";
import { clientIp, isRateLimited } from "@/lib/rate-limit";
import { sendCode } from "@/lib/sms";
import { isPairedTablet } from "@/lib/tablet";
import { sameMobile } from "@/lib/text";
import { childrenOfParent } from "@/lib/visits";

const schema = z.object({
  parentId: z.string().min(1).max(40),
  childIds: z.array(z.string().min(1).max(40)).min(1).max(10),
  action: z.enum(["CHECK_IN", "CHECK_OUT"]),
  mobile: z.string().min(1).max(30),
});

export async function POST(req: Request) {
  if (!(await isPairedTablet(req))) return fail(NOT_PAIRED, 401);
  const input = await body(req, schema);
  if (!input) return fail("Invalid request.", 400);
  const { parentId, childIds, action, mobile } = input;
  // Limits guessing another parent's number, and how often one parent can be texted.
  if ((await isRateLimited(`otp-ip:${clientIp(req)}`, 60_000, 20)) || (await isRateLimited(`otp:${parentId}`, 10 * 60_000, 5))) {
    return fail("Too many attempts. Please wait a few minutes or ask a staff member.", 429);
  }

  const parent = await db.parent.findFirst({ where: { id: parentId, active: true }, select: { mobile: true } });
  if (!parent || !sameMobile(parent.mobile, mobile)) {
    return fail("That number doesn't match our records. Please check it or ask a staff member.", 400);
  }

  const children = await childrenOfParent(parentId);
  const eligible = new Set(children.filter((c) => c.present === (action === "CHECK_OUT")).map((c) => c.id));
  if (!childIds.every((id) => eligible.has(id))) return fail("The list has changed. Please start again.", 409);

  const otp = await createOtp(parentId, action, childIds);
  const sms = await sendCode(parent.mobile, otp.code);
  if (!sms.sent) return fail("Text messages aren't set up yet. Please ask a staff member.", 503);
  return ok({ otpId: otp.id, testCode: sms.testCode });
}
