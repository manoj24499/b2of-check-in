import TodayBoard, { type Row } from "@/components/TodayBoard";
import { requireAdminPage } from "@/lib/auth";
import { db } from "@/lib/db";
import { clock, today } from "@/lib/time";

export const metadata = { title: "Today" };

export default async function TodayPage() {
  await requireAdminPage();
  const children = await db.child.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      parents: { where: { parent: { active: true } }, select: { parent: { select: { name: true } } } },
      visits: { where: { date: today() }, orderBy: { checkInAt: "desc" }, take: 1 },
    },
  });
  const rows: Row[] = children.map((child) => {
    const v = child.visits[0];
    return {
      id: child.id,
      name: child.name,
      parents: child.parents.map((p) => p.parent.name).join(", "),
      status: !v ? "away" : v.checkOutAt ? "gone" : "here",
      inAt: v ? clock(v.checkInAt) : "",
      inBy: v?.checkInBy ?? "",
      outAt: v ? clock(v.checkOutAt) : "",
      outBy: v?.checkOutBy ?? "",
    };
  });

  return <TodayBoard rows={rows} />;
}
