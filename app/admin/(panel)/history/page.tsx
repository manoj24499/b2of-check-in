import Face from "@/components/Face";
import Icon from "@/components/Icon";
import PageTitle from "@/components/PageTitle";
import { requireAdminPage } from "@/lib/auth";
import { db } from "@/lib/db";
import { visitHistory } from "@/lib/history";
import { clock, dayKey } from "@/lib/time";

export const metadata = { title: "History" };

/** "Monday, 28 December" for a stored date, which is midnight UTC. */
const dayTitle = (date: Date) =>
  `${date.toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" })}, ${date.toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" })}`;

export default async function HistoryPage({ searchParams }: { searchParams: Promise<{ from?: string; to?: string }> }) {
  await requireAdminPage();
  const { from, to } = await searchParams;
  const { fromKey, toKey, visits } = await visitHistory(from, to);
  // Same order as Today and Families, so each child keeps the same animal.
  const children = await db.child.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true } });
  const animal = new Map(children.map((c, i) => [c.id, i]));

  const days = new Map<string, typeof visits>();
  for (const v of [...visits].sort((a, b) => b.date.getTime() - a.date.getTime())) {
    const key = v.date.toISOString().slice(0, 10);
    days.set(key, [...(days.get(key) ?? []), v]);
  }

  return (
    <>
      <PageTitle title="The story so far" sub="Every drop-off and pick-up, day by day." />
      <form className="a-card a-filter">
        <label>
          From
          <input className="a-input" type="date" name="from" defaultValue={fromKey} />
        </label>
        <label>
          To
          <input className="a-input" type="date" name="to" defaultValue={toKey} />
        </label>
        <button className="a-btn go">
          <Icon name="search" size={16} /> Show
        </button>
        <a className="a-btn a-push" href={`/api/admin/export?from=${fromKey}&to=${toKey}`}>
          <Icon name="download" size={16} /> Export CSV
        </a>
      </form>
      {days.size === 0 && <p className="a-card a-empty">No records for these dates.</p>}
      {[...days].map(([key, list], n) => (
        <section key={key} className="a-card a-day">
          <h2 className={`c${n % 2}`}>{dayTitle(list[0].date)}</h2>
          {list.map((v) => (
            <div key={v.id} className="a-visit">
              <span className="a-visit-who">
                <Face index={animal.get(v.childId) ?? 0} size={42} />
                <b>{v.child.name}</b>
              </span>
              <span className="a-time">
                <Icon name="login" size={15} />
                <span>
                  <b>{clock(v.checkInAt)}</b> {v.checkInBy}
                </span>
              </span>
              {v.checkOutAt ? (
                <span className="a-time out">
                  <Icon name="logout" size={15} />
                  <span>
                    <b>{clock(v.checkOutAt)}</b> {v.checkOutBy}
                  </span>
                </span>
              ) : (
                <span className="a-time">{key === dayKey() ? "Still at school" : "Not checked out"}</span>
              )}
            </div>
          ))}
        </section>
      ))}
    </>
  );
}
