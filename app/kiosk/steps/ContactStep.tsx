"use client";

import Icon from "@/components/Icon";
import type { Contact } from "../api";
import PickCard from "../PickCard";

type Props = {
  items: Contact[];
  chosen: string;
  busy: boolean;
  onChoose: (id: string) => void;
  onSend: () => void;
};

/** The saved contact numbers for the children picked; the code goes to the one tapped. */
export default function ContactStep({ items, chosen, busy, onChoose, onSend }: Props) {
  return (
    <>
      <ul className="k-cards">
        {items.map((c, i) => (
          <PickCard key={c.id} index={i} name={c.name} detail={c.hint} mark="radio" selected={c.id === chosen} onClick={() => onChoose(c.id)} />
        ))}
      </ul>
      {items.length === 0 ? (
        <p className="k-hint">These children don&apos;t share a contact. Please check them in one at a time.</p>
      ) : (
        <button className="k-btn k-main" disabled={busy || !items.some((c) => c.id === chosen)} onClick={onSend}>
          {busy ? "Please wait…" : "Send it over"}
          <span className="k-chip">
            <Icon name="next" />
          </span>
        </button>
      )}
    </>
  );
}
