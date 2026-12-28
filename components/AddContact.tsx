"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "./Icon";
import { send } from "./send";

/** Adds another adult (for example the other parent) who may drop off and pick up this child. */
export default function AddContact({ childId, childName }: { childId: string; childName: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function close() {
    setOpen(false);
    setName("");
    setMobile("");
    setError("");
  }

  if (!open) {
    return (
      <button className="a-btn" onClick={() => setOpen(true)} aria-label={`Add contact for ${childName}`}>
        <Icon name="plus" size={15} /> Add contact
      </button>
    );
  }

  return (
    <form
      className="a-inline"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        const reply = await send("/api/admin/families", "POST", { contact: { childId, name, mobile } });
        setBusy(false);
        if (!reply.ok) return setError(reply.error);
        close();
        router.refresh();
      }}
    >
      <input className="a-input" autoFocus required placeholder="Contact name" aria-label={`Contact name for ${childName}`} value={name} onChange={(e) => setName(e.target.value)} />
      <input className="a-input" type="tel" required placeholder="Mobile number" aria-label={`Contact mobile for ${childName}`} value={mobile} onChange={(e) => setMobile(e.target.value)} />
      <div className="a-actions">
        <button className="a-btn main a-grow" disabled={busy}>
          Save
        </button>
        <button type="button" className="a-btn" onClick={close}>
          Cancel
        </button>
      </div>
      {error && (
        <p className="a-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
