import bcrypt from "bcryptjs";
import { z } from "zod";
import { startSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { body, fail, ok } from "@/lib/http";
import { clientIp, isRateLimited } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const input = await body(req, z.object({ email: z.string().trim().toLowerCase().max(200), password: z.string().max(200) }));
  if (!input) return fail("Enter your email and password.", 400);
  if ((await isRateLimited(`login-ip:${clientIp(req)}`, 60_000, 10)) || (await isRateLimited(`login:${input.email}`, 15 * 60_000, 10))) {
    return fail("Too many attempts. Please wait a few minutes.", 429);
  }
  const admin = await db.admin.findUnique({ where: { email: input.email } });
  if (!admin || !(await bcrypt.compare(input.password, admin.passwordHash))) return fail("Wrong email or password.", 401);
  await startSession(admin.id);
  return ok();
}
