"use client";

import { useState } from "react";
import Critter from "./Critter";
import Face from "./Face";
import Icon from "./Icon";
import PageTitle from "./PageTitle";
import VisitButton from "./VisitButton";

export type Row = {
  id: string;
  name: string;
  parents: string;
  status: "here" | "gone" | "away";
  inAt: string;
  inBy: string;
  outAt: string;
  outBy: string;
};

// Key, label, colour and animal for each count.
const TABS = [
  ["all", "Everyone", "c0", 0],
  ["here", "At school", "c2", 2],
  ["gone", "Gone home", "c3", 3],
  ["away", "Not here yet", "c1", 1],
] as const;

const STATUS = { here: "At school", gone: "Gone home", away: "Not here yet" };

/** Today's children: filter by where they are, or search by name. */
export default function TodayBoard({ rows }: { rows: Row[] }) {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("all");
  const [query, setQuery] = useState("");
  const count = (key: string) => (key === "all" ? rows.length : rows.filter((r) => r.status === key).length);
  const here = count("here");
  const q = query.trim().toLowerCase();
  // The number is kept from the full list, so a child's animal does not change when filtering.
  const shown = rows.map((r, i) => ({ ...r, at: i })).filter((r) => (tab === "all" || r.status === tab) && r.name.toLowerCase().includes(q));

  return (
    <>
      <PageTitle title="Today's little stars" sub={`${here === 1 ? "1 superstar is" : `${here} superstars are`} at school right now.`}>
        <label className="a-search">
          <Icon name="search" size={17} />
          <input type="search" aria-label="Find a child" placeholder="Find a little star" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </PageTitle>
      <div className="a-stats">
        {TABS.map(([key, label, tint, animal]) => (
          <button key={key} className={`a-stat ${tint}`} aria-pressed={tab === key} onClick={() => setTab(key)}>
            <span>
              <b className="d">{count(key)}</b>
              {label}
            </span>
            <Critter index={animal} />
          </button>
        ))}
      </div>
      {shown.length === 0 ? (
        <p className="a-card a-empty">{rows.length === 0 ? "No children yet. Add them under Families." : "No children to show here."}</p>
      ) : (
        <ul className="a-grid">
          {shown.map((r) => (
            <li key={r.id} className="a-card a-kid">
              <div className="a-who">
                <Face index={r.at} size={64} />
                <div>
                  <b>{r.name}</b>
                  {/* Parents tell apart children who share a name. */}
                  <small>{r.parents}</small>
                </div>
              </div>
              <div className="a-status">
                <span className={`a-pill ${r.status}`}>{STATUS[r.status]}</span>
                <span>{r.status === "here" ? `In ${r.inAt}` : r.status === "gone" ? `${r.inAt} to ${r.outAt}` : ""}</span>
              </div>
              <VisitButton childId={r.id} name={r.name} present={r.status === "here"} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
