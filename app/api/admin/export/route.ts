import type { NextRequest } from "next/server";
import { currentAdmin } from "@/lib/auth";
import { visitHistory } from "@/lib/history";
import { fail } from "@/lib/http";
import { csvCell } from "@/lib/text";
import { clock, dayKey } from "@/lib/time";

export async function GET(req: NextRequest) {
  if (!(await currentAdmin())) return fail("Please sign in again.", 401);
  const q = req.nextUrl.searchParams;
  const { fromKey, toKey, visits } = await visitHistory(q.get("from"), q.get("to"));
  const rows = visits.map((v) =>
    [dayKey(v.date), v.child.name, clock(v.checkInAt), v.checkInBy, clock(v.checkOutAt), v.checkOutBy ?? ""].map(csvCell).join(","),
  );
  return new Response(["Date,Child,Checked in,By,Checked out,By", ...rows].join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="attendance-${fromKey}-to-${toKey}.csv"`,
    },
  });
}
