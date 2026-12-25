"use client";

import { useState } from "react";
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

const TABS = [
  ["all", "Everyone"],
  ["here", "At school"],
  ["gone", "Gone home"],
  ["away", "Not here yet"],
] as const;

const STATUS = { here: "At school", gone: "Gone home", away: "Not here yet" };

/** Today's children: filter by where they are, or search by name. */
export default function TodayBoard({ rows }: { rows: Row[] }) {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("all");
  const [query, setQuery] = useState("");
  const count = (key: string) => (key === "all" ? rows.length : rows.filter((r) => r.status === key).length);
  const here = count("here");
  const q = query.trim().toLowerCase();
  const shown = rows.filter((r) => (tab === "all" || r.status === tab) && r.name.toLowerCase().includes(q));

  return (
    <>
      <div className="a-tabs">
        {TABS.map(([key, label]) => (
          <button key={key} className={`a-tab ${key}`} aria-pressed={tab === key} onClick={() => setTab(key)}>
            <b>{count(key)}</b>
            <span>{label}</span>
          </button>
        ))}
      </div>
      <div className="a-head">
        <div>
          <h1>{here === 1 ? "1 child is" : `${here} children are`} at school now</h1>
          <p className="a-muted">Refresh the page to see new check-ins.</p>
        </div>
        <input className="a-input" type="search" aria-label="Find a child" placeholder="Find a child" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="a-scroll">
        {rows.length === 0 ? (
          <p>No children yet. Add them under Families.</p>
        ) : shown.length === 0 ? (
          <p>No children to show here.</p>
        ) : (
          <table className="a-table">
            <thead>
              <tr>
                <th>Child</th>
                <th>Status</th>
                <th>Checked in</th>
                <th>Checked out</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  <td>
                    <div className="a-who">
                      <span className="a-avatar" aria-hidden="true">
                        {r.name.charAt(0).toUpperCase()}
                      </span>
                      <span>
                        {r.name}
                        {/* Parents tell apart children who share a name. */}
                        <span className="a-sub">{r.parents}</span>
                      </span>
                    </div>
                  </td>
                  <td>
                    <span className={`a-status ${r.status}`}>{STATUS[r.status]}</span>
                  </td>
                  <td>
                    {r.inAt}
                    <span className="a-sub">{r.inBy}</span>
                  </td>
                  <td>
                    {r.outAt}
                    <span className="a-sub">{r.outBy}</span>
                  </td>
                  <td>
                    <VisitButton childId={r.id} name={r.name} present={r.status === "here"} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
