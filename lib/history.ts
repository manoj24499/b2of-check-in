import { db } from "@/lib/db";
import { dayKey, dayValue } from "@/lib/time";

const ROW_CAP = 10_000;

/** `from` / `to` are "YYYY-MM-DD"; anything missing or invalid means today. */
export async function visitHistory(from?: string | null, to?: string | null) {
  const fromKey = from && dayValue(from) ? from : dayKey();
  const toKey = to && dayValue(to) ? to : dayKey();
  const visits = await db.visit.findMany({
    where: { date: { gte: dayValue(fromKey)!, lte: dayValue(toKey)! } },
    orderBy: { checkInAt: "desc" },
    take: ROW_CAP,
    include: { child: { select: { name: true } } },
  });
  return { fromKey, toKey, visits };
}
