"use client";

import Buddy from "@/components/Buddy";
import Icon from "@/components/Icon";
import type { Action } from "./api";
import Brand from "./Brand";

const HALVES = [
  { action: "CHECK_IN", tone: "is-arrive", icon: "backpack", word: "in", text: "Drop off your child" },
  { action: "CHECK_OUT", tone: "is-leave", icon: "home", word: "out", text: "Pick up your child" },
] as const;

/** B2OF's four pillars, as on b2of.com. */
const PILLARS = ["Problem Solving", "Philosophy", "Philanthropy", "Physical Fitness"];

const SPARKLE = "M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0z";

function Sparkle({ size, style }: { size: number; style: React.CSSProperties }) {
  return (
    <svg className="k-spark" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={style}>
      <path d={SPARKLE} />
    </svg>
  );
}

/** The first screen: two halves, check in and check out. */
export default function HomeScreen({ appName, onPick }: { appName: string; onPick: (action: Action) => void }) {
  // The list is written twice so the strip can loop without a gap.
  const strip = [...PILLARS, ...PILLARS];
  return (
    <main className="k-screen">
      <header className="k-header">
        <Brand appName={appName} />
        <div className="k-hello">
          <p>Hello there!</p>
          <Buddy size={70} />
        </div>
      </header>

      <div className="k-split">
        {HALVES.map((h) => (
          <button key={h.action} className={`k-half ${h.tone}`} aria-label={`Check ${h.word}: ${h.text}`} onClick={() => onPick(h.action)}>
            <span className="k-half-words">
              <Icon name={h.icon} />
              <span className="k-half-small">Check</span>
              <span className="k-big">{h.word.toUpperCase()}</span>
              <span>{h.text}</span>
            </span>
          </button>
        ))}
        <Sparkle size={44} style={{ left: "37%", top: "12%" }} />
        <Sparkle size={24} style={{ left: "33%", top: "24%", animationDuration: "5s" }} />
        <Sparkle size={36} style={{ right: "7%", top: "11%", animationDuration: "10s" }} />
      </div>

      <div className="k-ticker" aria-hidden="true">
        <div className="k-track">
          {[0, 1].map((copy) => (
            <div key={copy} style={{ display: "flex" }}>
              {strip.map((word, i) => (
                <span key={i}>
                  {word}
                  <svg viewBox="0 0 24 24">
                    <path d={SPARKLE} />
                  </svg>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
