/** A JSON request from an admin screen. */
export async function send<T = unknown>(url: string, method: "POST" | "PATCH" | "DELETE", body: object = {}) {
  const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  const data = await res?.json().catch(() => null);
  return { ok: Boolean(res?.ok), data: data as T, error: (data?.error as string) ?? "Something went wrong. Please try again." };
}
