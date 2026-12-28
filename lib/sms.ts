/**
 * Sends the code by text message. No SMS provider is connected yet: in development the code is handed back so it can
 * be shown on screen; in production nothing is sent. Connect a provider here and return { sent: true } without
 * `testCode`.
 *
 * SMS_TEST_MODE=true shows the code on the tablet in production too. Anyone at a paired tablet can then check a child in or
 * out under a parent's name, so it is for trials with made-up families only.
 */
export async function sendCode(mobile: string, code: string): Promise<{ sent: boolean; testCode?: string }> {
  if (process.env.NODE_ENV === "production" && process.env.SMS_TEST_MODE !== "true") {
    console.error(`No SMS provider is configured; nothing was sent to a number ending ${mobile.slice(-4)}.`);
    return { sent: false };
  }
  return { sent: true, testCode: code };
}
