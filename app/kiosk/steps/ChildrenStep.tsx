"use client";

import { useRef, useState } from "react";
import Icon from "@/components/Icon";
import type { Action, Child } from "../api";
import PickCard from "../PickCard";
import Runners, { type RunnersHandle } from "./Runners";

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
  const runners = useRef<RunnersHandle>(null);
  const [leaving, setLeaving] = useState(false);
  return (
    <>
      <ul className="k-cards is-row is-kids">
        {items.map((c, i) => {
          const eligible = c.present !== arriving;
          const on = selected.includes(c.id);
          const detail = !eligible ? (arriving ? "Already here" : "Not checked in") : on ? (arriving ? "Staying today" : "Going home") : "Tap to pick";
          return <PickCard key={c.id} index={i} name={c.name} avatar={c.avatar} detail={detail} mark="tick" selected={on} disabled={!eligible || leaving} onClick={() => onToggle(c.id)} />;
        })}
      </ul>
      <Runners ref={runners} items={items} selected={selected} />
      <button
        className="k-btn k-main"
        // Out of sight until a child is picked; its space is kept, so nothing jumps.
        style={{ visibility: selected.length ? "visible" : "hidden" }}
        disabled={selected.length === 0 || leaving}
        onClick={() => {
          setLeaving(true);
          runners.current?.runOff(onContinue);
        }}
      >
        Let&apos;s go
        <span className="k-chip">
          <Icon name="next" />
        </span>
      </button>
    </>
  );
}
