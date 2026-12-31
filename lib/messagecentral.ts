/**
 * Message Central "VerifyNow": it makes the code, texts it and later checks it, so the app never sees the code.
 * API: https://www.messagecentral.com/product/verify-now/api
 */
import { splitMobile } from "./text";

const BASE = "https://cpaas.messagecentral.com";
const TOKEN_MS = 10 * 60_000; // their docs don't say how long a token lasts, so it is renewed often

export type CodeCheck = "ok" | "wrong" | "expired" | "used" | "error";

type Json = {
  responseCode?: number | string;
  message?: string;
  token?: string;
  data?: { verificationId?: number | string; verificationStatus?: string; responseCode?: number | string } | null;
};

const env = () => ({
  // A token made in their console is used as it is, in place of logging in.
  fixedToken: process.env.MESSAGE_CENTRAL_TOKEN?.trim(),
  customerId: process.env.MESSAGE_CENTRAL_CUSTOMER_ID,
  // The API takes the password in Base64; the console's ready-made key can be given instead.
  key: process.env.MESSAGE_CENTRAL_KEY || Buffer.from(process.env.MESSAGE_CENTRAL_PASSWORD ?? "").toString("base64"),
});

export const isConfigured = () => !!(env().fixedToken || (env().customerId && env().key));

let cached: { value: string; until: number } | null = null;

/** The reply's JSON and HTTP status. Never logs the address, which carries the key. */
async function call(url: string, init: RequestInit) {
  const res = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(10_000) });
  return { status: res.status, json: ((await res.json().catch(() => null)) ?? {}) as Json };
}

async function token(): Promise<string> {
  const { fixedToken, customerId = "", key } = env();
  if (fixedToken) return fixedToken;
  if (cached && cached.until > Date.now()) return cached.value;
  const query = new URLSearchParams({ customerId, key, scope: "NEW" });
  const { status, json } = await call(`${BASE}/auth/v1/authentication/token?${query}`, {});
  if (!json.token) throw new Error(`Message Central refused the login (HTTP ${status}). Check the customer ID and key.`);
  cached = { value: json.token, until: Date.now() + TOKEN_MS };
  return json.token;
}

/** A call that needs the token; a refused token is renewed once. */
async function authorised(path: string, method: "GET" | "POST") {
  const send = async () => call(`${BASE}${path}`, { method, headers: { authToken: await token() } });
  let reply = await send();
  if (reply.status === 401 && env().fixedToken) console.error("Message Central refused MESSAGE_CENTRAL_TOKEN. It may have expired; put a new one in .env.");
  else if (reply.status === 401) {
    cached = null;
    reply = await send();
  }
  return reply;
}

const codeOf = (json: Json) => Number(json.data?.responseCode ?? json.responseCode);

/** Texts a new six digit code. `verificationId` is what the typed code is checked against. */
export async function startVerification(mobile: string): Promise<{ verificationId: string } | { error: "wait" | "failed" }> {
  const { countryCode, number } = splitMobile(mobile, process.env.SMS_COUNTRY_CODE || "91");
  const query = new URLSearchParams({ countryCode, mobileNumber: number, flowType: "SMS", otpLength: "6" });
  try {
    const { status, json } = await authorised(`/verification/v3/send?${query}`, "POST");
    if (codeOf(json) === 200 && json.data?.verificationId) return { verificationId: String(json.data.verificationId) };
    console.error(`Message Central did not send to a number ending ${number.slice(-4)}: HTTP ${status}, code ${codeOf(json)} ${json.message ?? ""}`);
    return { error: codeOf(json) === 506 ? "wait" : "failed" };
  } catch (error) {
    console.error("Message Central could not be reached:", error instanceof Error ? error.message : error);
    return { error: "failed" };
  }
}

export async function checkVerification(verificationId: string, code: string): Promise<CodeCheck> {
  const query = new URLSearchParams({ verificationId, code });
  try {
    const { status, json } = await authorised(`/verification/v3/validateOtp?${query}`, "GET");
    const result = codeOf(json);
    // Only a clear "completed" lets anyone through.
    if (result === 200 && json.data?.verificationStatus === "VERIFICATION_COMPLETED") return "ok";
    if (result === 702 || result === 700) return "wrong";
    if (result === 705) return "expired";
    if (result === 703) return "used";
    console.error(`Message Central could not check a code: HTTP ${status}, code ${result} ${json.message ?? ""}`);
    return "error";
  } catch (error) {
    console.error("Message Central could not be reached:", error instanceof Error ? error.message : error);
    return "error";
  }
}
