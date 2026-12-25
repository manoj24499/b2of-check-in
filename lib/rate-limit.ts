import { db } from "@/lib/db";

/** Fixed-window limit kept in the database, so it holds across restarts. */
export async function isRateLimited(key: string, windowMs: number, max: number): Promise<boolean> {
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowMs);
  const rows = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimit" (key, count, "resetAt") VALUES (${key}, 1, ${resetAt})
    ON CONFLICT (key) DO UPDATE SET
      count = CASE WHEN "RateLimit"."resetAt" > ${now} THEN "RateLimit".count + 1 ELSE 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" > ${now} THEN "RateLimit"."resetAt" ELSE ${resetAt} END
    RETURNING count`;
  return rows[0].count > max;
}

/** The address added by the reverse proxy in front of the app (the right-most one). */
export function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() || "unknown";
}
