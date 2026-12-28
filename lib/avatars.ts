// Drawn portraits for children: seven boys and seven girls. Staff choose one per child, and only its short code is
// saved. Each is a self-contained SVG, shown with <img>, so their gradients can't clash with one another.

type Hair = "side" | "spiky" | "curly" | "buzz" | "fringe" | "wavy" | "coils" | "bob" | "long" | "ponytail" | "braids" | "buns" | "curls" | "band";

type Portrait = { hair: Hair; skin: [light: string, dark: string]; locks: [light: string, dark: string]; shirt: [string, string]; back: string; eyes: string; glasses?: boolean };

const FAIR: Portrait["skin"] = ["#ffe0c4", "#e8b48f"];
const WARM: Portrait["skin"] = ["#f3c59b", "#d29468"];
const TAN: Portrait["skin"] = ["#d9a06f", "#ad7245"];
const BROWN: Portrait["skin"] = ["#b4774c", "#865031"];
const DEEP: Portrait["skin"] = ["#8d5a39", "#613820"];

const BLACK: Portrait["locks"] = ["#3d312c", "#120d0b"];
const DARK: Portrait["locks"] = ["#5e3d27", "#2a1a0f"];
const CHESTNUT: Portrait["locks"] = ["#9a5a2c", "#5a2f13"];
const SANDY: Portrait["locks"] = ["#d9a35a", "#9a6a2c"];

const PORTRAITS = {
  m1: { hair: "side", skin: WARM, locks: DARK, shirt: ["#4c8ee8", "#245aa8"], back: "#d7e8ff", eyes: "#4a2c17" },
  m2: { hair: "spiky", skin: FAIR, locks: CHESTNUT, shirt: ["#ef5b5b", "#b02a2a"], back: "#ffe0d6", eyes: "#2f6d8c" },
  m3: { hair: "curly", skin: BROWN, locks: BLACK, shirt: ["#f6b93b", "#c07c0a"], back: "#fff0c9", eyes: "#2b1a0e" },
  m4: { hair: "buzz", skin: DEEP, locks: BLACK, shirt: ["#3fae6a", "#1d7040"], back: "#d8f3e0", eyes: "#1f130a" },
  m5: { hair: "fringe", skin: TAN, locks: BLACK, shirt: ["#8a6fe0", "#53399f"], back: "#e8e0ff", eyes: "#2b1a0e", glasses: true },
  m6: { hair: "wavy", skin: FAIR, locks: SANDY, shirt: ["#35b6b4", "#11706f"], back: "#d5f4f3", eyes: "#3d6b3a" },
  m7: { hair: "coils", skin: TAN, locks: BLACK, shirt: ["#f07a2c", "#b04a06"], back: "#ffe6cf", eyes: "#2b1a0e" },
  f1: { hair: "bob", skin: WARM, locks: BLACK, shirt: ["#f472a8", "#b8336a"], back: "#ffdfed", eyes: "#3a210f" },
  f2: { hair: "long", skin: TAN, locks: DARK, shirt: ["#35b6b4", "#11706f"], back: "#d5f4f3", eyes: "#2b1a0e" },
  f3: { hair: "ponytail", skin: FAIR, locks: CHESTNUT, shirt: ["#8a6fe0", "#53399f"], back: "#e8e0ff", eyes: "#2f6d8c" },
  f4: { hair: "braids", skin: BROWN, locks: BLACK, shirt: ["#f6b93b", "#c07c0a"], back: "#fff0c9", eyes: "#2b1a0e" },
  f5: { hair: "buns", skin: DEEP, locks: BLACK, shirt: ["#ef5b5b", "#b02a2a"], back: "#ffe0d6", eyes: "#1f130a" },
  f6: { hair: "curls", skin: WARM, locks: DARK, shirt: ["#3fae6a", "#1d7040"], back: "#d8f3e0", eyes: "#3d6b3a", glasses: true },
  f7: { hair: "band", skin: FAIR, locks: SANDY, shirt: ["#4c8ee8", "#245aa8"], back: "#d7e8ff", eyes: "#4a2c17" },
} satisfies Record<string, Portrait>;

export type AvatarCode = keyof typeof PORTRAITS;
export const AVATAR_CODES = Object.keys(PORTRAITS) as AvatarCode[];
export const isAvatar = (code: unknown): code is AvatarCode => typeof code === "string" && Object.hasOwn(PORTRAITS, code);
export const avatarLabel = (code: AvatarCode) => `${code.startsWith("m") ? "Boy" : "Girl"} ${code.slice(1)}`;

const dots = (points: number[][], r: number, fill = "url(#h)") => points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join("");
const path = (d: string, fill = "url(#h)") => `<path d="${d}" fill="${fill}"/>`;

/** Hair that falls behind the head and shoulders. */
const BEHIND: Partial<Record<Hair, string>> = {
  bob: path("M22 44C20 12 80 12 78 44C79 58 82 66 76 71C68 74 32 74 24 71C18 66 21 58 22 44Z"),
  long: path("M22 42C20 10 80 10 78 42C80 66 86 86 76 94H24C14 86 20 66 22 42Z"),
  ponytail: path("M68 26C92 24 94 54 82 72C80 60 72 52 70 40Z"),
  curls: dots([[24, 34], [20, 48], [22, 62], [28, 73], [76, 34], [80, 48], [78, 62], [72, 73], [32, 22], [68, 22]], 10),
  band: path("M22 44C20 12 80 12 78 44C81 62 80 76 72 80H28C20 76 19 62 22 44Z"),
  buns: dots([[24, 20], [76, 20]], 12),
};

/** The hairline: a cap over the crown, different for each style. */
const CROWN = "M25 45C21 14 79 14 75 45C73 37 70 32 66 30C54 36 38 35 31 33C28 36 26 40 25 45Z";
const TOP: Record<Hair, string> = {
  side: path(CROWN) + path("M31 33C36 18 62 16 72 30C58 26 44 28 31 33Z"),
  spiky: path("M25 44L24 28L32 30L32 17L42 24L48 11L55 23L65 14L66 27L77 24L74 34L75 44C70 33 62 31 50 32C38 31 30 33 25 44Z"),
  curly: path(CROWN) + dots([[29, 30], [34, 22], [43, 18], [53, 17], [63, 20], [70, 26], [73, 34], [27, 38], [40, 27], [52, 26], [62, 29]], 7),
  buzz: `<path d="M26 43C23 17 77 17 74 43C70 29 62 26 50 26S30 29 26 43Z" fill="url(#h)" opacity=".92"/>`,
  fringe: path("M24 46C20 12 80 12 76 46C74 40 72 37 70 36C68 40 62 41 58 37C54 42 44 42 40 38C36 42 30 40 29 38C27 40 25 42 24 46Z"),
  wavy: path(CROWN) + path("M27 34C28 18 42 12 52 18C60 12 74 18 74 32C66 24 60 30 52 26C44 32 38 24 27 34Z"),
  coils: dots([[30, 34], [30, 25], [37, 19], [46, 15], [55, 15], [64, 19], [70, 25], [71, 34], [40, 26], [50, 23], [60, 26]], 7.5),
  bob: path("M24 48C20 14 80 14 76 48C74 38 70 33 66 31C52 38 36 37 30 35C27 38 25 42 24 48Z"),
  long: path(CROWN) + path("M50 17C38 22 28 34 25 56C22 34 30 18 50 17ZM50 17C62 22 72 34 75 56C78 34 70 18 50 17Z"),
  ponytail: path(CROWN),
  braids:
    path(CROWN) +
    dots([[23, 52], [21, 61], [21, 70], [22, 79], [77, 52], [79, 61], [79, 70], [78, 79]], 5.5) +
    dots([[22, 86], [78, 86]], 3, "#f0569a"),
  buns: path(CROWN) + dots([[29, 27], [71, 27]], 3, "#ffd43b"),
  curls: path(CROWN) + dots([[31, 27], [40, 20], [50, 18], [60, 20], [69, 27]], 8),
  band: path("M24 48C20 14 80 14 76 48C70 34 62 31 50 33C38 31 30 34 24 48Z") + `<path d="M26 34Q50 14 74 34" stroke="#e8437f" stroke-width="4.5" fill="none" stroke-linecap="round"/>`,
};

const gradient = (id: string, [from, to]: [string, string]) => `<linearGradient id="${id}" x1=".2" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`;

const eye = (x: number, colour: string) =>
  `<ellipse cx="${x}" cy="48" rx="5.2" ry="4.3" fill="#fff"/><circle cx="${x}" cy="48.4" r="3.4" fill="${colour}"/><circle cx="${x}" cy="48.4" r="1.7" fill="#0c0705"/>` +
  `<circle cx="${x + 1.3}" cy="47" r="1.1" fill="#fff"/><path d="M${x - 5.6} 46.8Q${x} 41.6 ${x + 5.6} 46.8" stroke="#2a1a10" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;

function draw({ hair, skin, locks, shirt, back, eyes, glasses }: Portrait): string {
  const girl = BEHIND[hair] !== undefined || hair === "braids" || hair === "ponytail";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs>` +
    `<radialGradient id="s" cx=".4" cy=".32" r=".75"><stop offset="0" stop-color="${skin[0]}"/><stop offset="1" stop-color="${skin[1]}"/></radialGradient>` +
    gradient("h", locks) +
    gradient("t", shirt) +
    `<radialGradient id="b" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="${back}"/></radialGradient></defs>` +
    `<rect width="100" height="100" fill="url(#b)"/>` +
    (BEHIND[hair] ?? "") +
    // Neck, its shadow under the chin, then shoulders and collar.
    `<path d="M41 66h18v18q-9 7-18 0z" fill="${skin[1]}"/><path d="M41 70q9 9 18 0v-6H41z" fill="#000" opacity=".12"/>` +
    `<path d="M14 100C15 85 29 80 41 79q9 9 18 0c12 1 26 6 27 21z" fill="url(#t)"/><path d="M40 79.5q10 10.500 20 0" stroke="#fff" stroke-width="2.2" fill="none" opacity=".75"/>` +
    // Ears and face.
    `<ellipse cx="25.500" cy="50" rx="5" ry="7" fill="url(#s)"/><ellipse cx="74.500" cy="50" rx="5" ry="7" fill="url(#s)"/>` +
    `<path d="M26 44C26 14 74 14 74 44C74 62 63 75 50 75S26 62 26 44Z" fill="url(#s)"/>` +
    `<ellipse cx="34" cy="58" rx="6" ry="4" fill="#e8645a" opacity=".2"/><ellipse cx="66" cy="58" rx="6" ry="4" fill="#e8645a" opacity=".2"/>` +
    eye(39.500, eyes) +
    eye(60.500, eyes) +
    `<path d="M33.500 40.500Q39.500 37.500 45 40M55 40Q60.500 37.500 66.500 40.500" stroke="${locks[1]}" stroke-width="${girl ? 1.5 : 2.1}" fill="none" stroke-linecap="round"/>` +
    `<path d="M50 50q-1 6-3 8q3 2.500 6 0" stroke="#000" stroke-opacity=".2" stroke-width="1.3" fill="none" stroke-linecap="round"/><ellipse cx="50" cy="55.500" rx="1.600" ry="2.500" fill="#fff" opacity=".22"/>` +
    // Smile: teeth between two lips.
    `<path d="M41.500 63.500Q50 66.500 58.500 63.500Q55.500 71 50 71T41.500 63.500Z" fill="#8a3a33"/><path d="M43.500 64.600Q50 66.800 56.500 64.600L55 66.600Q50 68 45 66.600Z" fill="#fff"/><path d="M45 69Q50 72.500 55 69Q50 70.500 45 69Z" fill="#d9716a"/>` +
    TOP[hair] +
    `<path d="M36 24Q50 17 64 23" stroke="#fff" stroke-width="2.200" opacity=".2" fill="none" stroke-linecap="round"/>` +
    (glasses ? `<g fill="#fff" fill-opacity=".12" stroke="#2b2f38" stroke-width="1.6"><rect x="31.500" y="41.500" width="16" height="13" rx="6"/><rect x="52.500" y="41.500" width="16" height="13" rx="6"/></g><path d="M47.500 46q2.500-2 5 0M31.500 46l-5-1M68.500 46l5-1" stroke="#2b2f38" stroke-width="1.6" fill="none"/>` : "") +
    `</svg>`
  );
}

/** A portrait as an image address. */
export const avatarSrc = (code: AvatarCode) => `data:image/svg+xml,${encodeURIComponent(draw(PORTRAITS[code]))}`;
