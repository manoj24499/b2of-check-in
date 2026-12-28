import { isAvatar } from "@/lib/avatars";
import { db } from "@/lib/db";
import { maskMobile } from "@/lib/text";
import { today } from "@/lib/time";
import type { VisitAction } from "@/lib/otp";

/**
 * A parent's children, each with whether they are at the venue right now and the contacts a code may be sent to.
 * Numbers are masked: this goes to the venue tablet.
 */
export async function childrenOfParent(parentId: string) {
  const children = await db.child.findMany({
    where: { active: true, parents: { some: { parentId, parent: { active: true } } } },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      avatar: true,
      visits: { where: { date: today(), checkOutAt: null }, select: { id: true } },
      parents: {
        where: { parent: { active: true } },
        orderBy: { parent: { name: "asc" } },
        select: { parent: { select: { id: true, name: true, mobile: true } } },
      },
    },
  });
  return children.map((c) => ({
    id: c.id,
    name: c.name,
    avatar: isAvatar(c.avatar) ? c.avatar : null,
    present: c.visits.length > 0,
    contacts: c.parents.map(({ parent }) => ({ id: parent.id, name: parent.name, hint: maskMobile(parent.mobile) })),
  }));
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
