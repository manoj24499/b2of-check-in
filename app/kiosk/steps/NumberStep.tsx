"use client";

import Icon from "@/components/Icon";

type Props = {
  label: string;
  note?: string;
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
  ready: boolean;
  busy: boolean;
  submitLabel: string;
  onSubmit: () => void;
};

/** A large number pad for the mobile number and the code. A real keyboard works too. */
export default function NumberStep({ label, note, value, onChange, maxLength, ready, busy, submitLabel, onSubmit }: Props) {
  const set = (next: string) => onChange(next.replace(/\D/g, "").slice(0, maxLength));
  // inputMode none: the pad below replaces the on-screen keyboard.
  const input = <input key={label} aria-label={label} autoFocus inputMode="none" autoComplete="off" value={value} onChange={(e) => set(e.target.value)} />;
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
      {maxLength === 6 ? (
        // The code: six boxes drawn under one real input.
        <>
          <div className="k-code">
            {Array.from({ length: maxLength }, (_, i) => (
              <span key={i} className={value[i] ? "on" : ""} aria-hidden="true">
                {value[i] && <b>{value[i]}</b>}
              </span>
            ))}
            {input}
          </div>
          <div className="k-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
        </>
      ) : (
        <div className="k-field is-digits">{input}</div>
      )}
      <div className="k-pad">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "Clear", "0", "Delete"].map((k) => (
          <button key={k} type="button" className={`k-btn ${k.length > 1 ? "is-word" : ""}`} onClick={() => set(k === "Clear" ? "" : k === "Delete" ? value.slice(0, -1) : value + k)}>
            {k}
          </button>
        ))}
      </div>
      <button className="k-btn is-main" disabled={!ready || busy}>
        {busy ? "Please wait…" : submitLabel}
        <span className="k-chip">
          <Icon name="next" />
        </span>
      </button>
    </form>
  );
}
