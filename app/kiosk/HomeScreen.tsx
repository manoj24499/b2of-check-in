"use client";

import { SKY_HOME } from "@/components/drawings";
import Icon from "@/components/Icon";
import type { Action } from "./api";
import Screen from "./Screen";

const CHOICES = [
  { action: "CHECK_IN", tone: "is-dark", icon: "login", label: "Check in", text: "Drop off your little star" },
  { action: "CHECK_OUT", tone: "", icon: "logout", label: "Check out", text: "Time for the pick-up hug" },
] as const;

export const PAIRED = (
  <span className="mono k-paired">
    <Icon name="shield" size={15} /> Paired tablet
  </span>
);

/** The first screen: check in or check out. */
export default function HomeScreen({ appName, onPick }: { appName: string; onPick: (action: Action) => void }) {
  return (
    <Screen appName={appName} aside={PAIRED} sky={SKY_HOME} balloon>
      <div className="k-home">
        <div className="rise">
          <p className="k-eyebrow">Drop-off and pick-up</p>
          <h1 className="d">
            High five in.
            <br />
            <span className="k-faded">Big hug out.</span>
            <br />
            <span className="k-mark">Yay, done!</span>
          </h1>
          <p className="k-lead">Find your name, tap your superstar and pop in the secret code from your phone.</p>
        </div>
        <div className="k-choices">
          {CHOICES.map((c) => (
            <button key={c.action} className={`k-btn k-choice rise ${c.tone}`} onClick={() => onPick(c.action)}>
              <Icon name={c.icon} size={44} />
              <span className="k-choice-foot">
                <span>
                  <span className="d">{c.label}</span>
                  <small>{c.text}</small>
                </span>
                <span className="k-chip">
                  <Icon name="next" size={26} />
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </Screen>
  );
}
