import { db } from "@/lib/db";
import { today } from "@/lib/time";
import type { VisitAction } from "@/lib/otp";

/** A parent's children, each with whether they are at the venue right now. */
export async function childrenOfParent(parentId: string) {
  const children = await db.child.findMany({
    where: { active: true, parents: { some: { parentId, parent: { active: true } } } },
    orderBy: { name: "asc" },
    select: { id: true, name: true, visits: { where: { date: today(), checkOutAt: null }, select: { id: true } } },
  });
  return children.map((c) => ({ id: c.id, name: c.name, present: c.visits.length > 0 }));
}

/** Checks children in or out and returns how many actually changed. */
export async function applyVisit(action: VisitAction, childIds: string[], by: string): Promise<number> {
  const date = today();
  const now = new Date();
  if (action === "CHECK_OUT") {
    const { count } = await db.visit.updateMany({
      where: { childId: { in: childIds }, date, checkOutAt: null },
      data: { checkOutAt: now, checkOutBy: by },
    });
    return count;
  }
  const children = await db.child.findMany({ where: { id: { in: childIds } }, select: { id: true } });
  // skipDuplicates: the database keeps one open visit per child per day.
  const { count } = await db.visit.createMany({
    data: children.map((c) => ({ childId: c.id, date, checkInAt: now, checkInBy: by })),
    skipDuplicates: true,
  });
  return count;
}
