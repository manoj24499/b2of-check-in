import AddTablet from "@/components/AddTablet";
import Critter, { CRITTER_COUNT } from "@/components/Critter";
import PageTitle from "@/components/PageTitle";
import RemoveButton from "@/components/RemoveButton";
import { requireAdminPage } from "@/lib/auth";
import { db } from "@/lib/db";
import { clock, dayKey, shortDay } from "@/lib/time";

export const metadata = { title: "Tablets" };

/** "Today, 9:12 AM" or "21 Dec, 4:05 PM", in the venue's time zone. */
function when(instant: Date) {
  const day = dayKey(instant);
  return `${day === dayKey() ? "Today" : shortDay(new Date(`${day}T00:00:00Z`))}, ${clock(instant)}`;
}

export default async function TabletsPage() {
  await requireAdminPage();
  const tablets = await db.tablet.findMany({ orderBy: { createdAt: "asc" } });

  return (
    <>
      <PageTitle title="Door helpers" sub="Only paired tablets can show parent names." />
      <AddTablet />
      {tablets.length === 0 ? (
        <p className="a-card a-empty">No tablets yet.</p>
      ) : (
        <ul className="a-grid">
          {tablets.map((t, i) => (
            <li key={t.id} className="a-card a-device">
              <span className="a-screen">
                <span className={t.tokenHash ? `c${i % CRITTER_COUNT}` : undefined}>{t.tokenHash ? <Critter index={i % CRITTER_COUNT} /> : <b className="d">?</b>}</span>
              </span>
              <b>{t.name}</b>
              <span className={`a-pill ${t.tokenHash ? "here" : "wait"}`}>{t.tokenHash ? "Paired" : "Waiting for code"}</span>
              <small>Last used: {t.lastUsedAt ? when(t.lastUsedAt) : "Never"}</small>
              <RemoveButton url="/api/admin/tablets" body={{ id: t.id }} confirm={`Remove ${t.name}? It will stop working until paired again.`} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
