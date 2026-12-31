import { z } from "zod";
import { db } from "@/lib/db";
import { body, fail, ok } from "@/lib/http";
import { NOT_PAIRED } from "@/lib/kiosk";
import { createOtp } from "@/lib/otp";
import { clientIp, isRateLimited } from "@/lib/rate-limit";
import { sendCode } from "@/lib/sms";
import { isPairedTablet } from "@/lib/tablet";
import { childrenOfParent } from "@/lib/visits";

const schema = z.object({
  parentId: z.string().min(1).max(40),
  childIds: z.array(z.string().min(1).max(40)).min(1).max(10),
  action: z.enum(["CHECK_IN", "CHECK_OUT"]),
  contactId: z.string().min(1).max(40),
});

export async function POST(req: Request) {
  if (!(await isPairedTablet(req))) return fail(NOT_PAIRED, 401);
  const input = await body(req, schema);
  if (!input) return fail("Invalid request.", 400);
  const { parentId, childIds, action, contactId } = input;
  // Limits how often one contact can be texted.
  if ((await isRateLimited(`otp-ip:${clientIp(req)}`, 60_000, 20)) || (await isRateLimited(`otp:${contactId}`, 10 * 60_000, 5))) {
    return fail("Too many attempts. Please wait a few minutes or ask a staff member.", 429);
  }


  // Read together, so the parent waits for one trip to the database rather than two.
  const [children, contact] = await Promise.all([
    childrenOfParent(parentId),
    // The code only goes to a saved number, and only to a contact of every child picked.
    db.parent.findFirst({
      where: { id: contactId, active: true, AND: childIds.map((childId) => ({ children: { some: { childId } } })) },
      select: { mobile: true },
    }),
  ]);
  const eligible = new Set(children.filter((c) => c.present === (action === "CHECK_OUT")).map((c) => c.id));
  if (!childIds.every((id) => eligible.has(id))) return fail("The list has changed. Please start again.", 409);
  if (!contact) return fail("That number isn't saved for these children. Please start again.", 409);

  // The visit is recorded under the contact who receives the code.
  // Sent first, so a failed text leaves an earlier code working.
  const sms = await sendCode(contact.mobile);
  if ("error" in sms) return fail(sms.error, 503);
  const otp = await createOtp(contactId, action, childIds, sms.proof);
  return ok({ otpId: otp.id, testCode: sms.testCode });
}
