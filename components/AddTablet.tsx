"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import { send } from "./send";

export default function AddTablet() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [code, setCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const reply = await send<{ code: string }>("/api/admin/tablets", "POST", { name });
    setError(reply.ok ? null : reply.error);
    if (!reply.ok) return;
    setCode(reply.data.code);
    setName("");
    router.refresh();
  }

  return (
    <div className="a-panel a-form">
      <form className="a-row" onSubmit={add}>
        <input className="a-input" style={{ maxWidth: "20rem" }} placeholder="Tablet name, e.g. Front desk" aria-label="Tablet name" value={name} onChange={(e) => setName(e.target.value)} required />
        <button className="a-btn main">
          <Icon name="plus" /> Get pairing code
        </button>
      </form>
      {error && <p style={{ color: "var(--bad)" }}>{error}</p>}
      {code && (
        <p role="status">
          Type this on the tablet within 15 minutes. It is shown only now.
          <br />
          <span className="a-code">{code}</span>
        </p>
      )}
    </div>
  );
}
