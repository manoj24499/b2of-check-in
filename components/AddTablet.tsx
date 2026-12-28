"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Critter from "@/components/Critter";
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
    <>
      <div className="a-card a-add">
        <form className="a-actions" onSubmit={add}>
          <input className="a-input a-wide" placeholder="Tablet name, for example Front desk" aria-label="Tablet name" value={name} onChange={(e) => setName(e.target.value)} required />
          <button className="a-btn main">
            <Icon name="plus" size={15} /> Get pairing code
          </button>
        </form>
        {error && (
          <p className="a-error" role="alert">
            {error}
          </p>
        )}
      </div>
      {code && (
        <div className="a-code" role="status">
          <Critter index={5} />
          <span className="d">{code}</span>
          <p>
            Type this on the tablet within 15 minutes.
            <br />
            It works once.
          </p>
        </div>
      )}
    </>
  );
}
