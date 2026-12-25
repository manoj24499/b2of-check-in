import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify, SignJWT } from "jose";
import { db } from "@/lib/db";
import { secret } from "@/lib/config";

const COOKIE = "b2of_admin";
const HOURS = 12;
const key = () => new TextEncoder().encode(secret());

export async function startSession(adminId: string) {
  const token = await new SignJWT({}).setProtectedHeader({ alg: "HS256" }).setSubject(adminId).setExpirationTime(`${HOURS}h`).sign(key());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: HOURS * 3600,
    path: "/",
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

/** The signed-in admin, or null. */
export async function currentAdmin() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    return await db.admin.findUnique({ where: { id: payload.sub ?? "" }, select: { id: true, name: true, email: true } });
  } catch {
    return null;
  }
}

/** For pages: sends anyone not signed in to the sign-in screen. */
export async function requireAdminPage() {
  return (await currentAdmin()) ?? redirect("/admin/login");
}
