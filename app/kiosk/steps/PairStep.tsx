"use client";

import { useState } from "react";
import Buddy from "@/components/Buddy";
import Icon from "@/components/Icon";
import Brand from "../Brand";
import { kioskPost, TOKEN_KEY } from "../api";

/** Shown once, to staff, on a tablet that isn't set up yet. */
export default function PairStep({ appName, onPaired }: { appName: string; onPaired: (token: string) => void }) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pair(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const reply = await kioskPost<{ token: string }>("pair", null, { code });
    setBusy(false);
    if (!reply.ok) return setError(reply.error);
    localStorage.setItem(TOKEN_KEY, reply.data.token);
    onPaired(reply.data.token);
  }

  return (
    <main className="k-screen">
      <header className="k-header">
        <h1>
          <Brand appName={appName} />
        </h1>
        <Buddy size={70} />
      </header>
      <div className="k-pair">
        <form onSubmit={pair}>
          <label htmlFor="pairing">Staff: make a code under Admin, Tablets, and enter it here.</label>
          <div className="k-field is-digits">
            <input id="pairing" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} autoComplete="off" />
          </div>
          {error && (
            <p className="k-error" role="alert">
              {error}
            </p>
          )}
          <button className="k-btn is-main" disabled={busy || code.trim().length < 4}>
            <Icon name="tablet" /> Set up this tablet
          </button>
        </form>
      </div>
    </main>
  );
}
