import { db } from "@/lib/db";
import { cleanName, isValidMobile, mobileDigits } from "@/lib/text";

export const IMPORT_ROW_LIMIT = 500;

/**
 * Adds families from rows of: parent name, mobile, child name, [second parent name, second mobile].
 * One row is one child. A child counts as already saved only when linked to one of the row's parents, so two
 * children who share a name are never merged (which would let the wrong adult collect one).
 */
export async function importFamilies(rows: string[][]) {
  const errors: string[] = [];
  let added = 0;
  let skipped = 0;
  for (const [index, cells] of rows.entries()) {
    const [p1 = "", m1 = "", child = "", p2 = "", m2 = ""] = cells;
    const line = index + 1;
    if (index === 0 && /mobile|phone/i.test(m1)) continue; // header row
    const parents = [{ name: cleanName(p1), mobile: mobileDigits(m1) }];
    if (p2.trim() || m2.trim()) parents.push({ name: cleanName(p2), mobile: mobileDigits(m2) });
    const childName = cleanName(child);
    if (!childName || parents.some((p) => !p.name || !isValidMobile(p.mobile))) {
      errors.push(`Row ${line}: needs a parent name, a valid mobile number and a child name.`);
      continue;
    }
    if (parents.length === 2 && parents[0].mobile === parents[1].mobile) {
      errors.push(`Row ${line}: the two parents need different mobile numbers.`);
      continue;
    }

    const existing = await db.parent.findMany({ where: { mobile: { in: parents.map((p) => p.mobile) } } });
    const clash = existing.find((e) => parents.some((p) => p.mobile === e.mobile && p.name.toLowerCase() !== e.name.toLowerCase()));
    if (clash) {
      errors.push(`Row ${line}: that mobile number is already saved for ${clash.name}.`);
      continue;
    }

    const isNew = await db.$transaction(async (tx) => {
      const ids: string[] = [];
      for (const p of parents) {
        const saved = await tx.parent.upsert({ where: { mobile: p.mobile }, create: p, update: { active: true } });
        ids.push(saved.id);
      }
      const known = await tx.child.findFirst({
        where: { name: { equals: childName, mode: "insensitive" }, parents: { some: { parentId: { in: ids } } } },
      });
      const childId = known
        ? (await tx.child.update({ where: { id: known.id }, data: { active: true } })).id
        : (await tx.child.create({ data: { name: childName } })).id;
      await tx.parentChild.createMany({ data: ids.map((parentId) => ({ parentId, childId })), skipDuplicates: true });
      return !known;
    });
    if (isNew) added++;
    else skipped++;
  }
  return { added, skipped, errors };
}

/**
 * Switches a parent off, along with any child who is then left with no parent. A child shared with another
 * parent stays. Records are kept, so past visits stay in the history.
 */
export async function removeParent(id: string) {
  await db.$transaction([
    db.parent.updateMany({ where: { id }, data: { active: false } }),
    db.child.updateMany({
      where: { parents: { some: { parentId: id }, none: { parent: { active: true } } } },
      data: { active: false },
    }),
  ]);
}
