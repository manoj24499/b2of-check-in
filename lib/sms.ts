/**
 * Sends the code by text message. No SMS provider is connected yet: in development the code is handed back so it can
 * be shown on screen; in production nothing is sent. Connect a provider here and return { sent: true } without
 * `testCode`.
 */
export async function sendCode(mobile: string, code: string): Promise<{ sent: boolean; testCode?: string }> {
  if (process.env.NODE_ENV === "production") {
    console.error(`No SMS provider is configured; nothing was sent to a number ending ${mobile.slice(-4)}.`);
    return { sent: false };
  }
  return { sent: true, testCode: code };
}
