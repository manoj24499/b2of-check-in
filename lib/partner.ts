// The API the B2OF website calls: it sends registrations and reads attendance. See docs/partner-api.md.
import { createHash, timingSafeEqual } from "node:crypto";
import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "@/lib/db";
import { fail } from "@/lib/http";
import { clientIp, isRateLimited } from "@/lib/rate-limit";
import { cleanName, isValidMobile, mobileDigits, storedMobile } from "@/lib/text";

const sha = (value: string) => createHash("sha256").update(value).digest();

/** Null when the request carries the partner key; otherwise the reply to send. */
export async function refusePartner(req: Request) {
  const key = process.env.PARTNER_API_KEY ?? "";
  if (key.length < 32) return fail("The partner API is not set up.", 503);
  const sent = req.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1] ?? "";
  if (timingSafeEqual(sha(sent), sha(key))) return null;
  if (await isRateLimited(`partner-ip:${clientIp(req)}`, 60_000, 20)) return fail("Too many attempts.", 429);
  return fail("Wrong or missing key.", 401);
}

const id = z.string().trim().min(1).max(100);
const contact = z.object({ id, name: z.string().max(100), mobile: z.string().max(30) });

export const registrationSchema = z.object({
  parent: contact,
  secondContact: contact.partial({ id: true }).nullish(),
  children: z
    .array(z.object({ id, name: z.string().max(100), gender: z.enum(["male", "female"]).nullish(), active: z.boolean().default(true) }))
    .min(1)
    .max(10),
});

export type Registration = z.infer<typeof registrationSchema>;

/** A registration that can't be saved; its message goes back to the website. */
export class Refused extends Error {
  constructor(message: string, readonly status = 409) {
    super(message);
  }
}

type Tx = Prisma.TransactionClient;

type Contact = { externalId?: string; name: string; mobile: string };

function cleanContact(input: { id?: string; name: string; mobile: string }, label: string): Contact {
  const country = process.env.SMS_COUNTRY_CODE || "91";
  const name = cleanName(input.name);
  const digits = mobileDigits(input.mobile);
  if (!name || !isValidMobile(digits)) throw new Refused(`${label} needs a name and a valid mobile number.`, 400);
  return { externalId: input.id, name, mobile: storedMobile(digits, country) };
}

const sameName = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

async function saveContact(tx: Tx, { externalId, name, mobile }: Contact): Promise<string> {
  const byId = externalId ? await tx.parent.findUnique({ where: { externalId } }) : null;
  // Numbers added by staff may have been typed with the country code.
  const country = process.env.SMS_COUNTRY_CODE || "91";
  const forms = mobile.length <= 10 ? [mobile, country + mobile] : [mobile];
  const holders = await tx.parent.findMany({ where: { mobile: { in: forms }, id: { not: byId?.id } } });
  const taken = new Refused(`The mobile number for ${name} is already saved for someone else.`);

  if (!byId) {
    const holder = holders.find((h) => h.active) ?? holders[0];
    if (!holder) return (await tx.parent.create({ data: { externalId, name, mobile } })).id;
    if (holder.active) {
      // Someone added by staff, or a second contact sent before, is taken over only when the name agrees too.
      if (!sameName(holder.name, name) || (externalId && holder.externalId)) throw taken;
    } else {
      // A removed number may belong to someone else now, so none of its old children come back with it.
      await tx.parentChild.deleteMany({ where: { parentId: holder.id } });
    }
    const data = { name, mobile, active: true, externalId: externalId ?? (holder.active ? holder.externalId : null) };
    return (await tx.parent.update({ where: { id: holder.id }, data })).id;
  }

  for (const holder of holders) {
    if (holder.active) throw taken;
    await tx.parent.update({ where: { id: holder.id }, data: { mobile: `removed:${holder.id}` } });
  }
  await tx.parent.update({ where: { id: byId.id }, data: { name, mobile, active: true } });
  // A code sent to the old number must not work any more.
  if (byId.mobile !== mobile) await voidCodes(tx, [byId.id]);
  return byId.id;
}

const voidCodes = (tx: Tx, parentIds: string[]) => tx.otp.updateMany({ where: { parentId: { in: parentIds }, usedAt: null }, data: { usedAt: new Date() } });

/** Switches off any of these adults who has no child left. */
const retire = (tx: Tx, ids: string[]) =>
  tx.parent.updateMany({ where: { id: { in: ids }, children: { none: { child: { active: true } } } }, data: { active: false } });

async function removeChildByExternalId(tx: Tx, externalId: string) {
  const child = await tx.child.findUnique({ where: { externalId }, select: { id: true, parents: { select: { parentId: true } } } });
  if (!child) return;
  await tx.child.update({ where: { id: child.id }, data: { active: false } });
  await retire(tx, child.parents.map((p) => p.parentId));
}

/**
 * Saves what the website knows about one family. The website is the authority: each child's contacts become exactly
 * the ones sent, so an adult dropped there can no longer collect the child.
 */
export async function saveRegistration({ parent, secondContact, children }: Registration) {
  const contacts = [cleanContact(parent, "parent")];
  if (secondContact) contacts.push(cleanContact(secondContact, "secondContact"));
  if (contacts.length > 1 && (contacts[0].mobile === contacts[1].mobile || contacts[0].externalId === contacts[1].externalId)) {
    throw new Refused("parent and secondContact need different IDs and mobile numbers.", 400);
  }
  if (new Set(children.map((c) => c.id)).size !== children.length) throw new Refused("Each child needs a different ID.", 400);
  if (children.some((c) => !cleanName(c.name))) throw new Refused("Each child needs a name.", 400);

  await db.$transaction(
    async (tx) => {
      for (const child of children.filter((c) => !c.active)) await removeChildByExternalId(tx, child.id);
      const current = children.filter((c) => c.active);
      if (!current.length) return;

      const parentIds: string[] = [];
      for (const c of contacts) parentIds.push(await saveContact(tx, c));

      for (const child of current) {
        const name = cleanName(child.name);
        const avatar = child.gender ? (child.gender === "female" ? "f1" : "m1") : undefined;
        const known =
          (await tx.child.findUnique({ where: { externalId: child.id }, select: { id: true } })) ??
          // A child staff had already added for one of these adults keeps their history.
          (await tx.child.findFirst({
            where: { externalId: null, name: { equals: name, mode: "insensitive" }, parents: { some: { parentId: { in: parentIds } } } },
            select: { id: true },
          }));
        const data = { externalId: child.id, name, avatar, active: true };
        const childId = known
          ? (await tx.child.update({ where: { id: known.id }, data, select: { id: true } })).id
          : (await tx.child.create({ data, select: { id: true } })).id;

        const dropped = await tx.parentChild.findMany({ where: { childId, parentId: { notIn: parentIds } }, select: { parentId: true } });
        if (dropped.length) {
          const ids = dropped.map((d) => d.parentId);
          await tx.parentChild.deleteMany({ where: { childId, parentId: { in: ids } } });
          await voidCodes(tx, ids);
          await retire(tx, ids);
        }
        await tx.parentChild.createMany({ data: parentIds.map((parentId) => ({ parentId, childId })), skipDuplicates: true });
      }
    },
    { timeout: 30_000, maxWait: 10_000 },
  );
}
