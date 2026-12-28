"use client";

import { useState } from "react";
import Icon from "@/components/Icon";
import { kioskPost, TOKEN_KEY } from "../api";
import Screen from "../Screen";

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
    <Screen appName={appName}>
      <div className="k-pair">
        <form className="rise" onSubmit={pair}>
          <p className="k-eyebrow">Staff only</p>
          <h1 className="d">Set up this tablet</h1>
          <label htmlFor="pairing">Make a code under Admin, Tablets, then enter it here.</label>
          <input id="pairing" className="k-field d" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} autoComplete="off" />
          {error && (
            <p className="k-error" role="alert">
              {error}
            </p>
          )}
          <button className="k-btn k-main" disabled={busy || code.trim().length < 4}>
            Pair tablet
            <span className="k-chip">
              <Icon name="next" />
            </span>
          </button>
        </form>
      </div>
    </Screen>
  );
}
