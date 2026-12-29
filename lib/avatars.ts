// The two children's characters. The app shows the .webp pictures in public/avatars (quick to draw); the .svg files are the artwork. Staff choose one per child, and only its short code is saved.

const AVATARS = {
  m1: { label: "Boy", file: "boy" },
  f1: { label: "Girl", file: "girl" },
} as const;

export type AvatarCode = keyof typeof AVATARS;
export const AVATAR_CODES = Object.keys(AVATARS) as AvatarCode[];

/** The character for a saved code. There used to be seven of each (m1 to m7, f1 to f7), so those still count. */
export const toAvatar = (code: unknown): AvatarCode | null => (typeof code === "string" && /^[mf][1-7]$/.test(code) ? (`${code[0]}1` as AvatarCode) : null);

export const avatarLabel = (code: AvatarCode) => AVATARS[code].label;
export const avatarSrc = (code: AvatarCode) => `/avatars/${AVATARS[code].file}.webp`;
