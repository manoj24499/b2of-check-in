import { NextResponse } from "next/server";
import type { z } from "zod";

export const fail = (error: string, status: number, extra: object = {}) => NextResponse.json({ error, ...extra }, { status });
export const ok = (data: object = { ok: true }) => NextResponse.json(data);

/** The request's JSON body checked against `schema`, or null. */
export async function body<T extends z.ZodType>(req: Request, schema: T): Promise<z.infer<T> | null> {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  return parsed.success ? parsed.data : null;
}
