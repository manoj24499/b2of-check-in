"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import type { AvatarCode } from "@/lib/avatars";
import AvatarPicker from "./AvatarPicker";
import { send } from "./send";

// The order of a row: the first contact, the child, then a name and mobile for each further contact.
const FIELDS = ["Contact name", "Contact mobile", "Child name"];
const EMPTY = ["", "", ""];
const MAX_CONTACTS = 5;

export default function FamilyForms() {
  const router = useRouter();
  const [row, setRow] = useState(EMPTY);
  const [avatar, setAvatar] = useState<AvatarCode | null>(null);
  const [csv, setCsv] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string[]>([]);
  const extra = (row.length - FIELDS.length) / 2;
  const set = (i: number, value: string) => setRow(row.map((v, j) => (j === i ? value : v)));

  async function submit(body: { row: string[]; avatar?: AvatarCode } | { csv: string }) {
    setBusy(true);
    setResult([]);
    const reply = await send<{ added: number; skipped: number; errors: string[] }>("/api/admin/families", "POST", body);
    if (!reply.ok) setResult([reply.error]);
    else {
      const { added, skipped, errors } = reply.data;
      setResult([`${added} children added, ${skipped} already saved.`, ...errors]);
      if (!errors.length) {
        if ("row" in body) {
          setRow(EMPTY);
          setAvatar(null);
        } else setCsv("");
      }
      router.refresh();
    }
    setBusy(false);
  }

  const contactButton = extra < MAX_CONTACTS - 1 && (
    <button type="button" className="a-btn" onClick={() => setRow([...row, "", ""])}>
      <Icon name="plus" size={15} /> Add contact
    </button>
  );
  const field = (i: number, label: string, type: string, ariaLabel = label) => (
    <input className="a-input" type={type} placeholder={label} aria-label={ariaLabel} required value={row[i]} onChange={(e) => set(i, e.target.value)} />
  );

  return (
    <div className="a-forms">
      <form
        className="a-card a-form is-new"
        onSubmit={(e) => {
          e.preventDefault();
          submit({ row, avatar: avatar ?? undefined });
        }}
      >
        <h2>Welcome a new child</h2>
        {field(2, "Child name", "text")}
        <p className="a-muted">Pick an avatar</p>
        <AvatarPicker value={avatar} onChange={setAvatar} label="Avatar for the new child" />
        <div className="a-pair">
          {field(0, "Contact name", "text")}
          {field(1, "Contact mobile", "tel")}
        </div>
        {Array.from({ length: extra }, (_, n) => {
          const at = FIELDS.length + 2 * n;
          return (
            <div key={n} className="a-pair has-remove">
              {field(at, "Contact name", "text", `Contact ${n + 2} name`)}
              {field(at + 1, "Contact mobile", "tel", `Contact ${n + 2} mobile`)}
              <button type="button" className="a-icon" aria-label={`Remove contact ${n + 2}`} onClick={() => setRow(row.filter((_, j) => j !== at && j !== at + 1))}>
                <Icon name="trash" size={15} />
              </button>
            </div>
          );
        })}
        <div className="a-actions">
          {contactButton}
          <button className="a-btn main a-grow" disabled={busy}>
            Add child
          </button>
        </div>
      </form>

      <form
        className="a-card a-form is-list"
        onSubmit={(e) => {
          e.preventDefault();
          submit({ csv });
        }}
      >
        <h2>Bring in a whole list</h2>
        <p className="a-muted">{FIELDS.join(", ")}. Add more name and mobile columns for more contacts.</p>
        <div className="a-drop">
          <label>
            <Icon name="upload" size={16} /> Choose a CSV file
            <input type="file" accept=".csv,text/csv" onChange={async (e) => setCsv((await e.target.files?.[0]?.text()) ?? "")} />
          </label>
          <textarea rows={3} aria-label="Rows to import" placeholder="or paste rows here" value={csv} onChange={(e) => setCsv(e.target.value)} />
        </div>
        <button className="a-btn blue" disabled={busy || !csv.trim()}>
          <Icon name="upload" size={15} /> Import list
        </button>
      </form>

      {result.length > 0 && (
        <ul role="status" className="a-result">
          {result.map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
