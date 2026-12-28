"use client";

import { AVATAR_CODES, avatarLabel, avatarSrc, type AvatarCode } from "@/lib/avatars";

type Props = { value: AvatarCode | null; onChange: (code: AvatarCode) => void; label: string };

/** Seven boys, then seven girls. */
export default function AvatarPicker({ value, onChange, label }: Props) {
  return (
    <div className="a-avatars" role="group" aria-label={label}>
      {AVATAR_CODES.map((code) => (
        <button key={code} type="button" aria-label={avatarLabel(code)} title={avatarLabel(code)} aria-pressed={value === code} onClick={() => onChange(code)}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a small inline drawing */}
          <img src={avatarSrc(code)} alt="" />
        </button>
      ))}
    </div>
  );
}
