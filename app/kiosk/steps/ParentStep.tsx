"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import type { Parent, Reply } from "../api";

type Props = {
  post: <T>(path: string, body: object) => Promise<Reply<T>>;
  busy: boolean;
  onChoose: (parent: Parent) => void;
  onError: (message: string | null) => void;
};

/** The parent finds their own name by typing the first few letters. */
export default function ParentStep({ post, busy, onChoose, onError }: Props) {
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<{ q: string; parents: Parent[] } | null>(null);
  const latest = useRef(0);
  const q = query.trim();

  useEffect(() => {
    const number = ++latest.current;
    if (q.length < 3) return;
    const timer = setTimeout(async () => {
      const reply = await post<{ parents: Parent[] }>("search", { q });
      if (number !== latest.current) return; // a newer search is on its way
      onError(reply.ok ? null : reply.error);
      setFound({ q, parents: reply.ok ? reply.data.parents : [] });
    }, 300);
    return () => clearTimeout(timer);
  }, [q, post, onError]);

  const parents = q.length >= 3 && found ? found.parents : [];

  return (
    <>
      <div className="k-field">
        <Icon name="search" />
        <input aria-label="Your name" autoFocus autoComplete="off" placeholder="First 3 letters" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <ul className="k-list">
        {parents.map((p, i) => (
          <li key={p.id} style={{ "--i": i } as React.CSSProperties}>
            <button className="k-btn k-row" disabled={busy} onClick={() => onChoose(p)}>
              <span className="k-initial" aria-hidden="true">
                {p.name.charAt(0).toUpperCase()}
              </span>
              <span className="k-row-name">
                {p.name}
                <small>{p.hint}</small>
              </span>
              <Icon name="next" />
            </button>
          </li>
        ))}
      </ul>
      {found?.q === q && parents.length === 0 && <p className="k-hint">No match. Please ask a staff member if your name is missing.</p>}
    </>
  );
}
