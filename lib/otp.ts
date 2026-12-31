import { createHmac, timingSafeEqual } from "crypto";
import { db } from "@/lib/db";
import { secret } from "@/lib/config";
import { checkVerification } from "@/lib/messagecentral";
import type { Proof } from "@/lib/sms";

export const OTP_TTL_MS = 5 * 60_000;
export const OTP_MAX_ATTEMPTS = 5;

export type VisitAction = "CHECK_IN" | "CHECK_OUT";

/** In `codeHash`, marks a code that Message Central holds; a hash of our own never starts like this. */
const REMOTE = "mc:";

function hashCode(parentId: string, code: string): string {
  return createHmac("sha256", secret()).update(`otp:${parentId}:${code}`).digest("hex");
}

/** Records a code that has been sent. Any earlier unused code of this parent stops working. */
export async function createOtp(parentId: string, action: VisitAction, childIds: string[], proof: Proof) {
  const now = new Date();
  await db.otp.updateMany({ where: { parentId, usedAt: null }, data: { usedAt: now } });
  const otp = await db.otp.create({
    data: { parentId, action, childIds, codeHash: "code" in proof ? hashCode(parentId, proof.code) : REMOTE + proof.verificationId, expiresAt: new Date(now.getTime() + OTP_TTL_MS) },
    select: { id: true },
  });
  return { id: otp.id };
}

/** Uses up an OTP. Every try is counted before the code is compared, and a code works only once. */
export async function consumeOtp(otpId: string, code: string) {
  const live = { id: otpId, usedAt: null, expiresAt: { gt: new Date() }, parent: { active: true } };
  const counted = await db.otp.updateMany({
    where: { ...live, attempts: { lt: OTP_MAX_ATTEMPTS } },
    data: { attempts: { increment: 1 } },
  });
  if (counted.count === 0) return { ok: false as const, error: "That code has expired. Please start again.", expired: true };

  const otp = await db.otp.findUniqueOrThrow({
    where: { id: otpId },
    include: { parent: { select: { id: true, name: true } } },
  });
  const wrong = { ok: false as const, error: "That code isn't right. Please check the message and try again.", expired: false };
  if (otp.codeHash.startsWith(REMOTE)) {
    const checked = await checkVerification(otp.codeHash.slice(REMOTE.length), code);
    if (checked === "wrong") return wrong;
    if (checked === "expired") return { ok: false as const, error: "That code has expired. Please start again.", expired: true };
    if (checked === "used") return { ok: false as const, error: "That code was already used. Please start again.", expired: true };
    if (checked === "error") return { ok: false as const, error: "We couldn't check the code. Please try again.", expired: false };
  } else {
    const given = Buffer.from(hashCode(otp.parentId, code));
    if (!timingSafeEqual(given, Buffer.from(otp.codeHash))) return wrong;
  }
  const claimed = await db.otp.updateMany({ where: { id: otpId, usedAt: null }, data: { usedAt: new Date() } });
  if (claimed.count === 0) return { ok: false as const, error: "That code was already used. Please start again.", expired: true };
  return { ok: true as const, parent: otp.parent, action: otp.action as VisitAction, childIds: otp.childIds };
}
