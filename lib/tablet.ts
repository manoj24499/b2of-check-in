import { createHash, randomBytes, randomInt } from "crypto";
import { db } from "@/lib/db";

export const TABLET_HEADER = "x-tablet-token";
export const PAIRING_TTL_MS = 15 * 60_000;

// No letters or digits that look alike.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const sha = (value: string) => createHash("sha256").update(value).digest("hex");

export const newPairingCode = () => Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
export const pairingHash = (code: string) => sha(`pair:${code.toUpperCase().replace(/[^A-Z0-9]/g, "")}`);

export function newTabletToken() {
  const token = randomBytes(32).toString("base64url");
  return { token, hash: sha(token) };
}

/**
 * KIOSK_PAIRING=off lets any browser use the check-in page without a pairing code, for client trials with made-up
 * families. Anyone who has the address can then look up parents and children, so remove the line afterwards.
 */
export const pairingRequired = () => process.env.KIOSK_PAIRING !== "off";

/** Is this request from a paired tablet? Tablet routes return names, so nothing else may call them. */
export async function isPairedTablet(req: Request): Promise<boolean> {
  if (!pairingRequired()) return true;
  const token = req.headers.get(TABLET_HEADER);
  if (!token || token.length > 200) return false;
  const found = await db.tablet.updateMany({ where: { tokenHash: sha(token) }, data: { lastUsedAt: new Date() } });
  return found.count === 1;
}
