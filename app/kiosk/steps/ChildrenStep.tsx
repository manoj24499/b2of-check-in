"use client";

import Icon from "@/components/Icon";
import type { Action, Child } from "../api";

type Props = {
  action: Action;
  items: Child[];
  selected: string[];
  onToggle: (id: string) => void;
  onContinue: () => void;
};

/** Each child is a tall card with their initial; tapping it picks them. */
export default function ChildrenStep({ action, items, selected, onToggle, onContinue }: Props) {
  const arriving = action === "CHECK_IN";
  return (
    <>
      <ul className="k-kids">
        {items.map((c, i) => {
          const eligible = c.present !== arriving;
          const on = selected.includes(c.id);
          return (
            <li key={c.id} style={{ "--i": i } as React.CSSProperties}>
              <button className="k-btn k-kid" aria-pressed={on} disabled={!eligible} onClick={() => onToggle(c.id)}>
                <span className="k-kid-initial" aria-hidden="true">
                  {c.name.charAt(0).toUpperCase()}
                </span>
                {on && (
                  <span className="k-tick" aria-hidden="true">
                    <Icon name="check" />
                  </span>
                )}
                <span className="k-kid-name">{c.name}</span>
                <small>{!eligible ? (arriving ? "Already here" : "Not checked in") : on ? (arriving ? "Staying today" : "Going home") : "Tap to pick"}</small>
              </button>
            </li>
          );
        })}
      </ul>
      <button className="k-btn is-main" disabled={selected.length === 0} onClick={onContinue}>
        Next
        <span className="k-chip">
          <Icon name="next" />
        </span>
      </button>
    </>
  );
}
