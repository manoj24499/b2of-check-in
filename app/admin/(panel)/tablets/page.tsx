import AddTablet from "@/components/AddTablet";
import Icon from "@/components/Icon";
import RemoveButton from "@/components/RemoveButton";
import { requireAdminPage } from "@/lib/auth";
import { db } from "@/lib/db";
import { clock, dayKey } from "@/lib/time";

export const metadata = { title: "Tablets" };

export default async function TabletsPage() {
  await requireAdminPage();
  const tablets = await db.tablet.findMany({ orderBy: { createdAt: "asc" } });

  return (
    <>
      <div>
        <h1>
          <Icon name="tablet" />
          Tablets
        </h1>
        <p className="a-muted">Only paired tablets can show parent names. Open /kiosk on the tablet.</p>
      </div>
      <AddTablet />
      <div className="a-panel a-scroll">
        {tablets.length === 0 ? (
          <p>No tablets yet.</p>
        ) : (
          <table className="a-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Status</th>
                <th>Last used</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {tablets.map((t) => (
                <tr key={t.id}>
                  <td>{t.name}</td>
                  <td>{t.tokenHash ? "Paired" : "Waiting to pair"}</td>
                  <td>{t.lastUsedAt ? `${dayKey(t.lastUsedAt)}, ${clock(t.lastUsedAt)}` : ""}</td>
                  <td>
                    <RemoveButton url="/api/admin/tablets" body={{ id: t.id }} confirm={`Remove ${t.name}? It will stop working until paired again.`} />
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
