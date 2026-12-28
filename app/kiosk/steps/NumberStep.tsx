"use client";

import Icon from "@/components/Icon";

const LENGTH = 6;

type Props = {
  note?: string;
  value: string;
  onChange: (value: string) => void;
  busy: boolean;
  submitLabel: string;
  onSubmit: () => void;
};

/** A large number pad for the code. A real keyboard works too. */
export default function NumberStep({ note, value, onChange, busy, submitLabel, onSubmit }: Props) {
  const set = (next: string) => onChange(next.replace(/\D/g, "").slice(0, LENGTH));
  const ready = value.length === LENGTH;
  return (
    <form
      className="k-number"
      onSubmit={(e) => {
        e.preventDefault();
        if (ready) onSubmit();
      }}
    >
      {note && (
        <p className="k-note">
          <Icon name="info" />
          {note}
        </p>
      )}
      {/* Six boxes drawn under one real input. inputMode none: the pad below replaces the on-screen keyboard. */}
      <div className="k-code">
        {Array.from({ length: LENGTH }, (_, i) => (
          <span key={i} className={`d ${i === value.length ? "is-next" : ""}`} aria-hidden="true">
            {value[i]}
          </span>
        ))}
        <input aria-label="6 digit code" autoFocus inputMode="none" autoComplete="off" value={value} onChange={(e) => set(e.target.value)} />
      </div>
      <div className="k-pad">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "Clear", "0", "Delete"].map((k) => (
          <button key={k} type="button" className={`k-btn d ${k.length > 1 ? "is-word" : ""}`} onClick={() => set(k === "Clear" ? "" : k === "Delete" ? value.slice(0, -1) : value + k)}>
            {k}
          </button>
        ))}
      </div>
      <button className="k-btn k-main" disabled={!ready || busy}>
        {busy ? "Please wait…" : submitLabel}
        <span className="k-chip">
          <Icon name="next" />
        </span>
      </button>
    </form>
  );
}
