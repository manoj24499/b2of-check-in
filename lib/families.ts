import type { AvatarCode } from "@/lib/avatars";
import { db } from "@/lib/db";
import { cleanName, isValidMobile, mobileDigits } from "@/lib/text";

export const IMPORT_ROW_LIMIT = 500;
export const MAX_CONTACTS = 5;

/**
 * Adds families from rows of: contact name, mobile, child name, then optionally more contacts as name, mobile pairs.
 * One row is one child. A child counts as already saved only when linked to one of the row's contacts, so two
 * children who share a name are never merged (which would let the wrong adult collect one).
 * `avatar` is for the welcome form, which adds one child.
 */
export async function importFamilies(rows: string[][], avatar?: AvatarCode) {
  const errors: string[] = [];
  let added = 0;
  let skipped = 0;
  for (const [index, cells] of rows.entries()) {
    const [p1 = "", m1 = "", child = "", ...rest] = cells;
    const line = index + 1;
    if (index === 0 && /mobile|phone/i.test(m1)) continue; // header row
    const parents = [{ name: cleanName(p1), mobile: mobileDigits(m1) }];
    for (let i = 0; i < rest.length; i += 2) {
      const [name = "", mobile = ""] = rest.slice(i, i + 2);
      if (name.trim() || mobile.trim()) parents.push({ name: cleanName(name), mobile: mobileDigits(mobile) });
    }
    if (parents.length > MAX_CONTACTS) {
      errors.push(`Row ${line}: a child can be imported with at most ${MAX_CONTACTS} contacts.`);
      continue;
    }
    const childName = cleanName(child);
    if (!childName || parents.some((p) => !p.name || !isValidMobile(p.mobile))) {
      errors.push(`Row ${line}: needs a child name, and a name and valid mobile number for each contact.`);
      continue;
    }
    if (new Set(parents.map((p) => p.mobile)).size !== parents.length) {
      errors.push(`Row ${line}: each contact needs a different mobile number.`);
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
        ? (await tx.child.update({ where: { id: known.id }, data: { active: true, avatar } })).id
        : (await tx.child.create({ data: { name: childName, avatar } })).id;
      await tx.parentChild.createMany({ data: ids.map((parentId) => ({ parentId, childId })), skipDuplicates: true });
      return !known;
    });
    if (isNew) added++;
    else skipped++;
  }
  return { added, skipped, errors };
}

/**
 * Gives a child another adult who may drop off and pick up. An adult already saved (same mobile and name, such as a
 * sibling's parent) is linked rather than created again. Returns why it couldn't be done, or null.
 */
export async function addContact(childId: string, name: string, mobile: string): Promise<string | null> {
  const contact = { name: cleanName(name), mobile: mobileDigits(mobile) };
  if (!contact.name || !isValidMobile(contact.mobile)) return "Enter a name and a valid mobile number.";

  return db.$transaction(async (tx) => {
    const child = await tx.child.findFirst({ where: { id: childId, active: true }, select: { id: true } });
    if (!child) return "That child has been removed. Refresh the page.";

    let saved = await tx.parent.findUnique({ where: { mobile: contact.mobile } });
    if (saved?.active && saved.name.toLowerCase() !== contact.name.toLowerCase()) {
      return `That mobile number is already saved for ${saved.name}.`;
    }
    if (saved && !saved.active) {
      // A removed number may belong to someone else now, so none of its old children come back with it.
      await tx.parentChild.deleteMany({ where: { parentId: saved.id } });
      saved = await tx.parent.update({ where: { id: saved.id }, data: { name: contact.name, active: true } });
    }
    saved ??= await tx.parent.create({ data: contact });

    const linked = await tx.parentChild.createMany({ data: [{ parentId: saved.id, childId }], skipDuplicates: true });
    return linked.count ? null : `${saved.name} is already a contact for this child.`;
  });
}

/**
 * Corrects an adult's name or number. An adult is saved once, so the change shows on every child they collect.
 * Returns why it couldn't be done, or null.
 */
export async function editContact(parentId: string, name: string, mobile: string): Promise<string | null> {
  const contact = { name: cleanName(name), mobile: mobileDigits(mobile) };
  if (!contact.name || !isValidMobile(contact.mobile)) return "Enter a name and a valid mobile number.";

  return db.$transaction(async (tx) => {
    const current = await tx.parent.findFirst({ where: { id: parentId, active: true }, select: { mobile: true } });
    if (!current) return "That contact has been removed. Refresh the page.";

    const holder = await tx.parent.findUnique({ where: { mobile: contact.mobile } });
    if (holder && holder.id !== parentId) {
      if (holder.active) return `That mobile number is already saved for ${holder.name}.`;
      // A removed contact still holds the number; their record is kept and the number is freed.
      await tx.parent.update({ where: { id: holder.id }, data: { mobile: `removed:${holder.id}` } });
    }
    await tx.parent.update({ where: { id: parentId }, data: contact });
    // A code sent to the old number must not work any more.
    if (current.mobile !== contact.mobile) await tx.otp.updateMany({ where: { parentId, usedAt: null }, data: { usedAt: new Date() } });
    return null;
  });
}

/** Stops one adult collecting one child. A child always keeps at least one contact. */
export async function removeContact(parentId: string, childId: string): Promise<string | null> {
  return db.$transaction(async (tx) => {
    const others = await tx.parentChild.count({ where: { childId, parentId: { not: parentId }, parent: { active: true } } });
    if (!others) return "A child needs at least one contact. Add another first, or remove the child.";
    await tx.parentChild.deleteMany({ where: { parentId, childId } });
    // A code already sent to them must not work any more.
    await tx.otp.updateMany({ where: { parentId, usedAt: null }, data: { usedAt: new Date() } });
    await tx.parent.updateMany({ where: { id: parentId, children: { none: { child: { active: true } } } }, data: { active: false } });
    return null;
  });
}

export async function setAvatar(childId: string, avatar: AvatarCode) {
  await db.child.updateMany({ where: { id: childId, active: true }, data: { avatar } });
}

/** Switches a child off, along with any contact left with no child. Records are kept for the history. */
export async function removeChild(id: string) {
  await db.$transaction([
    db.child.updateMany({ where: { id }, data: { active: false } }),
    db.parent.updateMany({
      where: { children: { some: { childId: id }, none: { child: { active: true } } } },
      data: { active: false },
    }),
  ]);
}
