"use client";

export const TOKEN_KEY = "b2of_tablet_token";

import type { AvatarCode } from "@/lib/avatars";

export type Action = "CHECK_IN" | "CHECK_OUT";
export type Parent = { id: string; name: string; hint: string };
export type Contact = { id: string; name: string; hint: string };
export type Child = { id: string; name: string; avatar: AvatarCode | null; present: boolean; contacts: Contact[] };

export type Reply<T> = { ok: true; data: T } | { ok: false; error: string; status: number };

export async function kioskPost<T>(path: string, token: string | null, body: object): Promise<Reply<T>> {
  try {
    const res = await fetch(`/api/kiosk/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(token ? { "x-tablet-token": token } : {}) },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    return res.ok
      ? { ok: true, data: data as T }
      : { ok: false, error: data.error ?? "Something went wrong. Please try again.", status: res.status };
  } catch {
    return { ok: false, error: "No connection. Please try again.", status: 0 };
  }
}
