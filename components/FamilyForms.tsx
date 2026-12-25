"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import { send } from "./send";

const FIELDS = ["Parent name", "Parent mobile", "Child name", "Second parent name (optional)", "Second parent mobile (optional)"];
const EMPTY = ["", "", "", "", ""];

export default function FamilyForms() {
  const router = useRouter();
  const [row, setRow] = useState(EMPTY);
  const [csv, setCsv] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string[]>([]);

  async function submit(body: { row: string[] } | { csv: string }) {
    setBusy(true);
    setResult([]);
    const reply = await send<{ added: number; skipped: number; errors: string[] }>("/api/admin/families", "POST", body);
    if (!reply.ok) setResult([reply.error]);
    else {
      const { added, skipped, errors } = reply.data;
      setResult([`${added} children added, ${skipped} already saved.`, ...errors]);
      if (!errors.length) {
        if ("row" in body) setRow(EMPTY);
        else setCsv("");
      }
      router.refresh();
    }
    setBusy(false);
  }

  return (
    <div className="a-cols">
      <form
        className="a-panel a-form"
        onSubmit={(e) => {
          e.preventDefault();
          submit({ row });
        }}
      >
        <h2>
          <Icon name="plus" /> Add one child
        </h2>
        {FIELDS.map((label, i) => (
          <input key={label} className="a-input" placeholder={label} aria-label={label} required={i < 3} value={row[i]} onChange={(e) => setRow(row.map((v, j) => (j === i ? e.target.value : v)))} />
        ))}
        <button className="a-btn main" disabled={busy}>
          <Icon name="plus" /> Add child
        </button>
      </form>

      <form
        className="a-panel a-form"
        onSubmit={(e) => {
          e.preventDefault();
          submit({ csv });
        }}
      >
        <h2>
          <Icon name="upload" /> Import a list
        </h2>
        <p className="a-muted">One child per row: {FIELDS.join(", ")}. Paste from a spreadsheet or choose a CSV file.</p>
        <input type="file" accept=".csv,text/csv" aria-label="CSV file" onChange={async (e) => setCsv((await e.target.files?.[0]?.text()) ?? "")} />
        <textarea className="a-input" rows={8} aria-label="Rows to import" value={csv} onChange={(e) => setCsv(e.target.value)} />
        <button className="a-btn main" disabled={busy || !csv.trim()}>
          <Icon name="upload" /> Import list
        </button>
      </form>

      {result.length > 0 && (
        <ul role="status" style={{ gridColumn: "1 / -1" }}>
          {result.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
