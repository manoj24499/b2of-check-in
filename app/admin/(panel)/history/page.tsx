import Icon from "@/components/Icon";
import { requireAdminPage } from "@/lib/auth";
import { visitHistory } from "@/lib/history";
import { clock, dayKey } from "@/lib/time";

export const metadata = { title: "History" };

export default async function HistoryPage({ searchParams }: { searchParams: Promise<{ from?: string; to?: string }> }) {
  await requireAdminPage();
  const { from, to } = await searchParams;
  const { fromKey, toKey, visits } = await visitHistory(from, to);

  return (
    <>
      <h1>
        <Icon name="clock" />
        History
      </h1>
      <form className="a-row">
        <label>
          From
          <input className="a-input" type="date" name="from" defaultValue={fromKey} />
        </label>
        <label>
          To
          <input className="a-input" type="date" name="to" defaultValue={toKey} />
        </label>
        <button className="a-btn main">
          <Icon name="search" /> Show
        </button>
        <a className="a-btn" href={`/api/admin/export?from=${fromKey}&to=${toKey}`}>
          <Icon name="download" /> Export CSV
        </a>
      </form>
      <div className="a-panel a-scroll">
        {visits.length === 0 ? (
          <p>No records for these dates.</p>
        ) : (
          <table className="a-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Child</th>
                <th>Checked in</th>
                <th>Checked out</th>
              </tr>
            </thead>
            <tbody>
              {visits.map((v) => (
                <tr key={v.id}>
                  <td>{dayKey(v.date)}</td>
                  <td>{v.child.name}</td>
                  <td>
                    {clock(v.checkInAt)}
                    <span className="a-sub">{v.checkInBy}</span>
                  </td>
                  <td>
                    {v.checkOutAt ? clock(v.checkOutAt) : "Not checked out"}
                    <span className="a-sub">{v.checkOutBy}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
