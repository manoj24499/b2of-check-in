"use client";

import Icon from "@/components/Icon";
import type { Action, Child } from "../api";
import PickCard from "../PickCard";

type Props = {
  action: Action;
  items: Child[];
  selected: string[];
  onToggle: (id: string) => void;
  onContinue: () => void;
};

/** One card per child; tapping it picks them. */
export default function ChildrenStep({ action, items, selected, onToggle, onContinue }: Props) {
  const arriving = action === "CHECK_IN";
  return (
    <>
      <ul className="k-cards is-row">
        {items.map((c, i) => {
          const eligible = c.present !== arriving;
          const on = selected.includes(c.id);
          const detail = !eligible ? (arriving ? "Already here" : "Not checked in") : on ? (arriving ? "Staying today" : "Going home") : "Tap to pick";
          return <PickCard key={c.id} index={i} name={c.name} avatar={c.avatar} detail={detail} mark="tick" selected={on} disabled={!eligible} onClick={() => onToggle(c.id)} />;
        })}
      </ul>
      <button className="k-btn k-main" disabled={selected.length === 0} onClick={onContinue}>
        Let&apos;s go
        <span className="k-chip">
          <Icon name="next" />
        </span>
      </button>
    </>
  );
}
