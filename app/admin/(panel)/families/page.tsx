import AddContact from "@/components/AddContact";
import ChildAvatar from "@/components/ChildAvatar";
import FamilyForms from "@/components/FamilyForms";
import PageTitle from "@/components/PageTitle";
import RemoveButton from "@/components/RemoveButton";
import { requireAdminPage } from "@/lib/auth";
import { isAvatar } from "@/lib/avatars";
import { db } from "@/lib/db";

export const metadata = { title: "Families" };

export default async function FamiliesPage() {
  await requireAdminPage();
  const children = await db.child.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    include: { parents: { where: { parent: { active: true } }, include: { parent: true }, orderBy: { parent: { name: "asc" } } } },
  });

  return (
    <>
      <PageTitle title="Our families" sub="Everyone listed for a child can drop off and pick up." />
      <FamilyForms />
      {children.length === 0 ? (
        <p className="a-card a-empty">No families yet.</p>
      ) : (
        <ul className="a-grid">
          {children.map((child, i) => (
            <li key={child.id} className="a-card a-family">
              <div className="a-who">
                <ChildAvatar childId={child.id} childName={child.name} avatar={isAvatar(child.avatar) ? child.avatar : null} index={i} />
                <b>{child.name}</b>
                <RemoveButton icon label={`Remove ${child.name}`} url="/api/admin/families" body={{ kind: "child", id: child.id }} confirm={`Remove ${child.name}? Past attendance is kept.`} />
              </div>
              {child.parents.map(({ parent }) => (
                <div key={parent.id} className="a-contact">
                  <span>
                    <b>{parent.name}</b>
                    <small>{parent.mobile}</small>
                  </span>
                  <RemoveButton
                    icon
                    label={`Remove ${parent.name} as a contact for ${child.name}`}
                    url="/api/admin/families"
                    body={{ kind: "contact", parentId: parent.id, childId: child.id }}
                    confirm={`Remove ${parent.name} as a contact for ${child.name}?`}
                  />
                </div>
              ))}
              <AddContact childId={child.id} childName={child.name} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
