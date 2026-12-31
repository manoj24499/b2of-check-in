/**
 * Sends the code by text message through Message Central (lib/messagecentral.ts).
 *
 * SMS_TEST_MODE=true sends nothing and shows the code on the tablet, in production too. Anyone at a paired tablet can
 * then check a child in or out under a parent's name, so it is for trials with made-up families only. Without test mode
 * and without Message Central settings, development shows the code on screen and production refuses to send.
 */
import { randomInt } from "crypto";
import { isConfigured, startVerification } from "@/lib/messagecentral";

/** How the typed code will be checked: against our own `code`, or by Message Central. */
export type Proof = { code: string } | { verificationId: string };

export async function sendCode(mobile: string): Promise<{ proof: Proof; testCode?: string } | { error: string }> {
  const testing = process.env.SMS_TEST_MODE === "true";
  if (!testing && isConfigured()) {
    const sent = await startVerification(mobile);
    if ("verificationId" in sent) return { proof: sent };
    return { error: sent.error === "wait" ? "A code was just sent to this number. Please wait a minute and try again." : "We couldn't send the text. Please try again or ask a staff member." };
  }
  if (!testing && process.env.NODE_ENV === "production") {
    console.error(`No SMS provider is configured; nothing was sent to a number ending ${mobile.slice(-4)}.`);
    return { error: "Text messages aren't set up yet. Please ask a staff member." };
  }
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  return { proof: { code }, testCode: code };
}
