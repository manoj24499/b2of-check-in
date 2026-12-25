import FamilyForms from "@/components/FamilyForms";
import Icon from "@/components/Icon";
import RemoveButton from "@/components/RemoveButton";
import { requireAdminPage } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata = { title: "Families" };

export default async function FamiliesPage() {
  await requireAdminPage();
  const parents = await db.parent.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    include: { children: { where: { child: { active: true } }, include: { child: true } } },
  });

  return (
    <>
      <div>
        <h1>
          <Icon name="users" />
          Families
        </h1>
        <p className="a-muted">Codes go only to the mobile numbers saved here.</p>
      </div>
      <FamilyForms />
      <div className="a-panel a-scroll">
        {parents.length === 0 ? (
          <p>No families yet.</p>
        ) : (
          <table className="a-table">
            <thead>
              <tr>
                <th>Parent</th>
                <th>Mobile</th>
                <th>Children</th>
              </tr>
            </thead>
            <tbody>
              {parents.map((p) => (
                <tr key={p.id}>
                  <td>
                    {p.name} <RemoveButton url="/api/admin/families" body={{ kind: "parent", id: p.id }} confirm={`Remove ${p.name}, and any child who has no other parent saved? Past attendance is kept.`} />
                  </td>
                  <td>{p.mobile}</td>
                  <td>
                    {p.children.map(({ child }) => (
                      <div key={child.id}>
                        {child.name} <RemoveButton url="/api/admin/families" body={{ kind: "child", id: child.id }} confirm={`Remove ${child.name}? Past attendance is kept.`} />
                      </div>
                    ))}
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
