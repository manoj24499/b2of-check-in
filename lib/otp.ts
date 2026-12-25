import { createHmac, randomInt, timingSafeEqual } from "crypto";
import { db } from "@/lib/db";
import { secret } from "@/lib/config";

export const OTP_TTL_MS = 5 * 60_000;
export const OTP_MAX_ATTEMPTS = 5;

export type VisitAction = "CHECK_IN" | "CHECK_OUT";

function hashCode(parentId: string, code: string): string {
  return createHmac("sha256", secret()).update(`otp:${parentId}:${code}`).digest("hex");
}

/** A new six digit code. Any earlier unused code of this parent stops working. */
export async function createOtp(parentId: string, action: VisitAction, childIds: string[]) {
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const now = new Date();
  await db.otp.updateMany({ where: { parentId, usedAt: null }, data: { usedAt: now } });
  const otp = await db.otp.create({
    data: { parentId, action, childIds, codeHash: hashCode(parentId, code), expiresAt: new Date(now.getTime() + OTP_TTL_MS) },
    select: { id: true },
  });
  return { id: otp.id, code };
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
  const given = Buffer.from(hashCode(otp.parentId, code));
  if (!timingSafeEqual(given, Buffer.from(otp.codeHash))) {
    return { ok: false as const, error: "That code isn't right. Please check the message and try again.", expired: false };
  }
  const claimed = await db.otp.updateMany({ where: { id: otpId, usedAt: null }, data: { usedAt: new Date() } });
  if (claimed.count === 0) return { ok: false as const, error: "That code was already used. Please start again.", expired: true };
  return { ok: true as const, parent: otp.parent, action: otp.action as VisitAction, childIds: otp.childIds };
}
