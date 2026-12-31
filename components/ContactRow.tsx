"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "./Icon";
import RemoveButton from "./RemoveButton";
import { send } from "./send";

type Props = {
  parent: { id: string; name: string; mobile: string };
  childId: string;
  childName: string;
};

/** One adult on a child's card: their number, with buttons to correct it or to take them off this child. */
export default function ContactRow({ parent, childId, childName }: Props) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(parent.name);
  const [mobile, setMobile] = useState(parent.mobile);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!editing) {
    return (
      <div className="a-contact">
        <span>
          <b>{parent.name}</b>
          <small>{parent.mobile}</small>
        </span>
        <button
          type="button"
          className="a-icon"
          title={`Edit ${parent.name}`}
          aria-label={`Edit ${parent.name}, contact for ${childName}`}
          onClick={() => {
            // Start from what is saved now, not from an earlier edit that was cancelled.
            setName(parent.name);
            setMobile(parent.mobile);
            setError("");
            setEditing(true);
          }}
        >
          <Icon name="edit" size={15} />
        </button>
        <RemoveButton
          icon
          label={`Remove ${parent.name} as a contact for ${childName}`}
          url="/api/admin/families"
          body={{ kind: "contact", parentId: parent.id, childId }}
          confirm={`Remove ${parent.name} as a contact for ${childName}?`}
        />
      </div>
    );
  }

  return (
    <form
      className="a-inline"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        const reply = await send("/api/admin/families", "PATCH", { parentId: parent.id, name, mobile });
        setBusy(false);
        if (!reply.ok) return setError(reply.error);
        setEditing(false);
        router.refresh();
      }}
    >
      <input className="a-input" autoFocus required placeholder="Contact name" aria-label="Contact name" value={name} onChange={(e) => setName(e.target.value)} />
      <input className="a-input" type="tel" required placeholder="Mobile number" aria-label="Contact mobile" value={mobile} onChange={(e) => setMobile(e.target.value)} />
      <div className="a-actions">
        <button className="a-btn main a-grow" disabled={busy}>
          Save
        </button>
        <button type="button" className="a-btn" onClick={() => setEditing(false)}>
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
