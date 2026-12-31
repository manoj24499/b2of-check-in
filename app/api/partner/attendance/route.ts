import { db } from "@/lib/db";
import { fail, ok } from "@/lib/http";
import { refusePartner } from "@/lib/partner";
import { dayKey, dayValue, localIso } from "@/lib/time";

export async function GET(req: Request) {
  const refused = await refusePartner(req);
  if (refused) return refused;

  const query = new URL(req.url).searchParams;
  const childId = query.get("childId");
  if (!childId) return fail("childId is required.", 400);
  const from = dayValue(query.get("from") ?? dayKey());
  const to = dayValue(query.get("to") ?? dayKey());
  if (!from || !to || from > to) return fail("from and to must be dates (YYYY-MM-DD), with from first.", 400);

  const child = await db.child.findUnique({
    where: { externalId: childId },
    select: { visits: { where: { date: { gte: from, lte: to } }, orderBy: { checkInAt: "desc" }, take: 1000 } },
  });
  if (!child) return fail("No child with that ID.", 404);

  return ok({
    childId,
    visits: child.visits.map((v) => ({
      date: v.date.toISOString().slice(0, 10),
      checkInAt: localIso(v.checkInAt),
      checkInBy: v.checkInBy,
      checkOutAt: v.checkOutAt && localIso(v.checkOutAt),
      checkOutBy: v.checkOutBy,
    })),
  });
}
