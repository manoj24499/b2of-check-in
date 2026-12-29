/**
 * The check-in tablet's street: clouds, the town and its traffic.
 * Plain SVG strings; useSceneMotion.ts moves the parts marked cloud, student and car. Keep the moving ones (CLOUDS,
 * TRAFFIC) apart from the still ones, or every frame redraws the whole street.
 */

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/* ---------- sky ---------- */

const cloud = (x: number, y: number, scale: number, seconds: number) =>
  `<g class="cloud" data-x="${x}" data-seconds="${seconds}" transform="translate(${x} 0)"><g transform="translate(0 ${y}) scale(${scale})">` +
  `<path d="M18 52C2 52-3 30 13 26C10 10 30 2 42 12C48-8 82-10 90 12C104 2 124 14 118 28C136 28 138 52 118 52Z" fill="url(#cloudFill)"/>` +
  `<path d="M24 46C44 52 92 52 114 44" stroke="#cfe6fb" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/></g></g>`;

export const CLOUDS =
  `<defs><linearGradient id="cloudFill" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#dcedfc"/></linearGradient></defs>` +
  cloud(40, 96, 0.95, 70) +
  cloud(320, 128, 0.6, 105) +
  cloud(610, 88, 1.1, 60) +
  cloud(830, 236, 0.75, 85);

/* ---------- town ---------- */

const GROUND_Y = 716;
/** The middle of the school door. */
export const DOOR_X = 512;

/** A row-by-column block of windows. */
const windows = (x: number, y: number, cols: number, rows: number, gapX: number, gapY: number, w = 12, h = 13) =>
  range(rows)
    .flatMap((r) =>
      range(cols).map(
        (c) =>
          `<rect x="${x + c * gapX}" y="${y + r * gapY}" width="${w}" height="${h}" rx="2" fill="#7cc4f5" stroke="#fff" stroke-width="1.5"/>` +
          `<path d="M${x + c * gapX + 2} ${y + r * gapY + h - 3}l${w - 6}-${h - 6}" stroke="#fff" stroke-width="1" opacity=".7"/>`,
      ),
    )
    .join("");

/** A block with a flat roof: offices and flats. */
const block = (x: number, w: number, h: number, wall: string, trim: string, cols: number, rows: number) =>
  `<rect x="${x}" y="${GROUND_Y - h}" width="${w}" height="${h}" fill="${wall}"/>` +
  `<rect x="${x - 3}" y="${GROUND_Y - h - 6}" width="${w + 6}" height="8" rx="2" fill="${trim}"/>` +
  `<rect x="${x + w - 9}" y="${GROUND_Y - h + 2}" width="9" height="${h - 2}" fill="#000" opacity=".07"/>` +
  windows(x + (w - (cols - 1) * 20 - 12) / 2, GROUND_Y - h + 12, cols, rows, 20, 22) +
  `<rect x="${x + w / 2 - 9}" y="${GROUND_Y - 22}" width="18" height="22" rx="2" fill="${trim}"/>`;

const house = (x: number, w: number, wall: string, roof: string) =>
  `<rect x="${x + w - 24}" y="${GROUND_Y - 84}" width="11" height="24" fill="#a9553a"/>` +
  `<rect x="${x}" y="${GROUND_Y - 50}" width="${w}" height="50" fill="${wall}"/>` +
  `<path d="M${x - 8} ${GROUND_Y - 48}L${x + w / 2} ${GROUND_Y - 84}L${x + w + 8} ${GROUND_Y - 48}Z" fill="${roof}"/>` +
  windows(x + 9, GROUND_Y - 39, 1, 1, 0, 0, 15, 15) +
  windows(x + w - 24, GROUND_Y - 39, 1, 1, 0, 0, 15, 15) +
  `<rect x="${x + w / 2 - 8}" y="${GROUND_Y - 27}" width="16" height="27" rx="7" fill="#8a4b25"/>`;

const shop = (x: number, w: number) =>
  `<rect x="${x}" y="${GROUND_Y - 66}" width="${w}" height="66" fill="#fde2e4"/>` +
  `<rect x="${x - 3}" y="${GROUND_Y - 72}" width="${w + 6}" height="9" rx="2" fill="#c2255c"/>` +
  `<rect x="${x + 8}" y="${GROUND_Y - 58}" width="${w - 16}" height="14" rx="3" fill="#fff"/>` +
  `<text x="${x + w / 2}" y="${GROUND_Y - 47.5}" text-anchor="middle" font-size="10" font-weight="700" fill="#c2255c">BOOKS</text>` +
  range(6)
    .map((i) => `<path d="M${x + (i * w) / 6} ${GROUND_Y - 40}h${w / 6}v8a${w / 12} 6 0 01-${w / 6} 0z" fill="${i % 2 ? "#fff" : "#e8590c"}"/>`)
    .join("") +
  `<rect x="${x + 7}" y="${GROUND_Y - 24}" width="${w - 40}" height="18" rx="2" fill="#7cc4f5"/>` +
  `<rect x="${x + w - 27}" y="${GROUND_Y - 25}" width="18" height="25" rx="2" fill="#8a4b25"/>`;

/** The B2OF school, in the middle of the street so that it shows on every screen size. */
const school = (x: number) => {
  const w = 176;
  const mid = x + w / 2;
  return (
    `<path d="M${mid} ${GROUND_Y - 124}v-24" stroke="#343a40" stroke-width="2.5"/>` +
    `<g transform="translate(${mid + 1} ${GROUND_Y - 147})"><path class="flag" d="M0 0q8-4 15 0t13 0v13q-6 4-13 0t-15 0z" fill="#3cb54a"/></g>` +
    `<rect x="${x}" y="${GROUND_Y - 92}" width="${w}" height="92" fill="#fff4e0"/>` +
    `<path d="M${x - 8} ${GROUND_Y - 90}L${mid} ${GROUND_Y - 128}L${x + w + 8} ${GROUND_Y - 90}Z" fill="#f06400"/>` +
    `<circle cx="${mid}" cy="${GROUND_Y - 104}" r="9" fill="#fff"/><path d="M${mid} ${GROUND_Y - 109}v5h4" stroke="#111214" stroke-width="1.6" fill="none"/>` +
    // The school's own logo on a signboard over the door.
    `<rect x="${mid - 57}" y="${GROUND_Y - 89}" width="114" height="34" rx="4" fill="#fff" stroke="#c05000" stroke-width="2"/>` +
    `<image href="/b2of-logo.png" x="${mid - 52}" y="${GROUND_Y - 86}" width="104" height="28" preserveAspectRatio="xMidYMid meet"/>` +
    windows(x + 12, GROUND_Y - 34, 2, 1, 24, 0, 16, 18) +
    windows(x + w - 52, GROUND_Y - 34, 2, 1, 24, 0, 16, 18) +
    `<path d="M${mid - 20} ${GROUND_Y}v-37a20 15 0 0140 0v37z" fill="#3d2314" stroke="#c05000" stroke-width="2"/>` +
    `<path d="M${mid - 20} ${GROUND_Y}v-42l8 4v40zM${mid + 20} ${GROUND_Y}v-42l-8 4v40z" fill="#c05000"/>`
  );
};

const tree = (x: number, scale: number, leaf: string) =>
  `<g transform="translate(${x} ${GROUND_Y}) scale(${scale})"><g class="sway" style="animation-delay:-${(x % 30) / 10}s">` +
  `<rect x="-4" y="-30" width="8" height="30" rx="3" fill="#9a6a3f"/><circle cy="-46" r="23" fill="${leaf}"/><circle cx="-14" cy="-34" r="15" fill="${leaf}"/><circle cx="14" cy="-34" r="15" fill="${leaf}"/><circle cx="-7" cy="-52" r="7" fill="#fff" opacity=".25"/></g></g>`;

const busStop = (x: number) =>
  `<path d="M${x} ${GROUND_Y + 8}v-44" stroke="#495057" stroke-width="3"/><rect x="${x - 13}" y="${GROUND_Y - 48}" width="26" height="15" rx="3" fill="#1971c2"/>` +
  `<text x="${x}" y="${GROUND_Y - 37}" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">BUS</text>`;

/* ---------- students ---------- */

type Hair = "short" | "spiky" | "ponytail" | "bun" | "curly" | "braids" | "cap";

type Look = {
  skin: string;
  hair: string;
  style: Hair;
  top: string;
  bottom: string;
  wear: "shorts" | "trousers" | "skirt" | "dress";
  shoes: string;
  /** Height, where 1 is average. */
  size: number;
  bag?: string;
  glasses?: boolean;
  stripes?: string;
  /** Something carried in the front hand. */
  holds?: "balloon" | "lunchbox" | "ball";
};

/** A shape in one colour with light falling on it from above. */
const solid = (d: string, fill: string) => `<path d="${d}" fill="${fill}"/><path d="${d}" fill="url(#sheen)"/>`;

/** A leg with a knee: the thigh swings from the hip and the shin bends below it. */
const leg = (x: number, side: "a" | "b", look: Look) => {
  const bare = look.wear !== "trousers";
  const thigh = look.wear === "skirt" || look.wear === "dress" ? look.skin : look.bottom;
  return (
    `<g transform="translate(${x} -19)"><g class="thigh ${side}">` +
    `<path d="M-2.300 0Q-2.500 5-1.700 9.500H1.700Q2.500 5 2.300 0Z" fill="${thigh}"/>` +
    `<g transform="translate(0 9)"><g class="shin ${side}">` +
    `<path d="M-1.700-.5Q-2.200 3-1.100 8H1.100Q1.500 3 1.700-.5Z" fill="${bare ? look.skin : look.bottom}"/>` +
    (bare ? `<path d="M-1.300 5.500h2.600V8h-2.600z" fill="#fff"/>` : "") +
    solid("M-1.800 7.200h2.600q3.700.6 3.900 2.800h-6.500z", look.shoes) +
    `<path d="M-1.800 10h6.500" stroke="#212529" stroke-width=".8"/>` +
    `</g></g></g></g>`
  );
};

/** An arm, slightly bent at the elbow, with a hand. */
const arm = (x: number, side: "a" | "b", look: Look, extra = "") =>
  `<g transform="translate(${x} -30.500)"><g class="arm ${side}">` +
  `<path d="M0 0L-.4 6L2.800 11" stroke="${look.skin}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` +
  `<path d="M0 0L-.3 4.500" stroke="${look.top}" stroke-width="3.400" stroke-linecap="round"/>` +
  `<circle cx="3" cy="11.400" r="1.500" fill="${look.skin}"/>` +
  extra +
  `</g></g>`;

/** Hair behind the head, then the hair over it. The head is centred on (0.5, -37.5). */
const hairdo = ({ hair, style }: Look) => {
  const crown = `<path d="M-3.800-35.500Q-5.600-43.500.8-43.300Q5.800-43 5-38.200Q2.500-41.200-.5-40.200L-1.200-36.800Q-2.600-37.500-2.200-35Z" fill="${hair}"/>` +
    `<path d="M-2.500-41.800Q.5-43 3-41.600" stroke="#fff" stroke-width=".6" fill="none" opacity=".35"/>`;
  switch (style) {
    case "spiky":
      return crown + `<path d="M-3.500-41l.3-3.800 2 2.200 1.500-3.400 1.600 3.300 2.500-2.600-.1 3.500 2-.4-2 3z" fill="${hair}"/>`;
    case "ponytail":
      return `<path d="M-2.500-40Q-9-40-7.500-28Q-4.800-31-2.500-37Z" fill="${hair}"/>` + crown + `<circle cx="-3.800" cy="-39" r="1.100" fill="#f06595"/>`;
    case "bun":
      return crown + `<circle cx="-3.200" cy="-42.800" r="2.500" fill="${hair}"/>`;
    case "curly":
      return crown + [[-3.8, -38], [-3.2, -41], [-.8, -43], [2, -43.2], [4.4, -41.4], [-4.2, -35]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.100" fill="${hair}"/>`).join("");
    case "braids":
      return crown + `<path d="M-3-37Q-6-33-4.500-26M-1.500-35Q-2.800-31-1.800-27" stroke="${hair}" stroke-width="2" fill="none" stroke-linecap="round" stroke-dasharray="2.200 .5"/>`;
    case "cap":
      return `<path d="M-3.800-35.500Q-4.800-39-3.500-40l2 .5-.3 3Z" fill="${hair}"/>` + solid("M-4.300-39.200Q-4-44 .7-44T5.800-39.400Z", "#e8590c") + `<path d="M4.500-39.600h4.500q.8 1.600-1.500 1.600l-3-.4z" fill="#a84300"/>`;
    default:
      return crown;
  }
};

/** A child seen from the side, facing right, with the shoes at y = 0 and about 43 tall. */
const child = (look: Look) => {
  const { skin, top, bottom, wear, bag, glasses, stripes, holds } = look;
  const carried =
    holds === "lunchbox"
      ? solid("M-.5 12h7.500v6h-7.500z", "#12b886") + `<path d="M1.500 12q1.700-2.500 3.500 0" stroke="#087f5b" stroke-width=".9" fill="none"/>`
      : holds === "balloon"
        ? `<path d="M3 11.400q9-12 6-28" stroke="#868e96" stroke-width=".5" fill="none"/><ellipse cx="9" cy="-23" rx="5" ry="6.500" fill="#f03e3e"/><ellipse cx="9" cy="-23" rx="5" ry="6.500" fill="url(#sheen)"/><ellipse cx="7" cy="-25.500" rx="1.200" ry="2" fill="#fff" opacity=".55"/>`
        : holds === "ball"
          ? `<circle cx="4" cy="14.500" r="3.800" fill="#ff922b"/><circle cx="4" cy="14.500" r="3.800" fill="url(#sheen)"/><path d="M.2 14.500h7.600M4 10.700v7.600" stroke="#a84300" stroke-width=".5"/>`
          : "";
  const skirt = wear === "skirt" || wear === "dress";
  return (
    `<ellipse cy=".6" rx="7.500" ry="1.500" fill="#000" opacity=".25"/>` +
    leg(-.6, "b", look) +
    leg(.8, "a", look) +
    `<g class="bob">` +
    arm(1.6, "b", look) +
    (bag ? solid("M-8.500-30.500q3-2 6-.5v12q-3 1.500-6-.5q-2-5.500 0-11z", bag) + `<path d="M-8.800-24h4.500v5h-4.500z" fill="#000" opacity=".18"/>` : "") +
    `<path d="M-.8-33.500h2.800v3h-2.800z" fill="${skin}"/>` +
    solid("M-3.400-30.500Q.4-33 4-30.500Q4.800-25 3.600-18.500H-3.200Q-4.400-25-3.400-30.500Z", top) +
    (stripes ? `<path d="M-3.800-26.500h7.800M-3.700-23h7.500" stroke="${stripes}" stroke-width="1.300"/>` : "") +
    (skirt ? solid("M-3.300-21h7L6-12.500Q.5-11-5-12.500Z", wear === "dress" ? top : bottom) : solid("M-3.300-20.500h7l-.2 3.500h-6.600z", bottom)) +
    (bag ? `<path d="M-2.500-31.500Q1-29 .5-22" stroke="${bag}" stroke-width="1.500" fill="none"/>` : "") +
    `<path d="M-3.600-38q.2-5 4.600-5t4.200 4.500l1.300 2.200-1.200.5q-.3 4-4.200 4t-4.700-6.200z" fill="${skin}"/>` +
    `<path d="M-3.600-38q.2-5 4.600-5t4.200 4.500l1.300 2.200-1.200.5q-.3 4-4.200 4t-4.700-6.200z" fill="url(#sheen)" opacity=".6"/>` +
    `<circle cx="-.6" cy="-36.600" r="1.100" fill="${skin}" stroke="#000" stroke-opacity=".25" stroke-width=".5"/>` +
    hairdo(look) +
    `<ellipse cx="3.300" cy="-37.700" rx=".65" ry=".85" fill="#212529"/><path d="M2.300-39.400q1.200-.7 2.300 0" stroke="#212529" stroke-width=".45" fill="none"/><path d="M2.800-34.600q1 .7 2 0" stroke="#7a3b2e" stroke-width=".6" fill="none"/>` +
    (glasses ? `<circle cx="3.500" cy="-37.700" r="1.800" fill="none" stroke="#212529" stroke-width=".55"/><path d="M1.700-38l-2.500.8" stroke="#212529" stroke-width=".55"/>` : "") +
    arm(.2, "a", look, carried) +
    `</g>`
  );
};

/** Keeps the tallest child well under the school door. */
const CHILD_SCALE = 0.85;

/**
 * Children walk in from off the edge of the drawing to the school door. `offset` is how far through that walk a child
 * begins, 0 to 1; `still` is where they stand without motion.
 */
const student = (side: "left" | "right", offset: number, still: number, look: Look) => {
  const from = side === "left" ? -30 : 1054;
  const y = GROUND_Y + 7;
  return (
    `<g class="student" data-from="${from}" data-offset="${offset}" data-y="${y}" transform="translate(${still} ${y})">` +
    `<g transform="scale(${(side === "left" ? 1 : -1) * look.size * CHILD_SCALE} ${look.size * CHILD_SCALE})">${child(look)}</g></g>`
  );
};

// Children on the same side share a pace and are spaced out, so they never walk through each other.
const STUDENTS = [
  student("left", 0.82, 420, { skin: "#f1c27d", hair: "#2b1d0e", style: "spiky", top: "#e03131", bottom: "#364fc7", wear: "shorts", shoes: "#212529", size: 1, bag: "#495057" }),
  student("left", 0.62, 310, { skin: "#c68642", hair: "#1a1110", style: "braids", top: "#f783ac", bottom: "#f783ac", wear: "dress", shoes: "#c2255c", size: 0.9, holds: "balloon" }),
  student("left", 0.38, 200, { skin: "#8d5524", hair: "#120c08", style: "curly", top: "#fcc419", bottom: "#495057", wear: "trousers", shoes: "#e8590c", size: 1.14, bag: "#2f9e44", glasses: true }),
  student("left", 0.14, 90, { skin: "#ffdbac", hair: "#a0522d", style: "bun", top: "#7048e8", bottom: "#ffd43b", wear: "skirt", shoes: "#5f3dc4", size: 0.96, holds: "lunchbox" }),
  student("right", 0.78, 620, { skin: "#e0ac69", hair: "#3b2417", style: "cap", top: "#20c997", bottom: "#343a40", wear: "shorts", shoes: "#f8f9fa", size: 0.86, holds: "ball", stripes: "#fff" }),
  student("right", 0.5, 790, { skin: "#c68642", hair: "#1a1110", style: "ponytail", top: "#339af0", bottom: "#1c3d5a", wear: "trousers", shoes: "#e64980", size: 1.08, bag: "#f06595" }),
  student("right", 0.22, 930, { skin: "#a86b3c", hair: "#0d0805", style: "short", top: "#fff", bottom: "#2b8a3e", wear: "shorts", shoes: "#1864ab", size: 0.94, bag: "#f76707", glasses: true, stripes: "#1c7ed6" }),
].join("");

/* ---------- traffic ---------- */

/** A tyre in its arch, with an alloy rim whose spokes turn. */
const wheel = (x: number, r: number) =>
  `<g transform="translate(${x} ${-r})"><circle r="${r + 2.5}" fill="#16181b" opacity=".55"/><circle r="${r}" fill="#1b1d21"/><circle r="${r - 1}" fill="none" stroke="#343a40" stroke-width="1"/>` +
  `<g class="wheel-hub"><circle r="${r * 0.6}" fill="url(#rim)"/>` +
  range(5)
    .map((i) => `<path d="M0 0V${-r * 0.55}" stroke="#495057" stroke-width="${r * 0.14}" transform="rotate(${i * 72})"/>`)
    .join("") +
  `<circle r="${r * 0.17}" fill="#868e96"/></g></g>`;

const shadow = (rx: number) => `<ellipse cy="1" rx="${rx}" ry="4" fill="url(#shade)"/>`;

/** A window with the sky reflected in it. */
const glass = (d: string) => `<path d="${d}" fill="url(#glass)" stroke="#2b2f36" stroke-width="1.200" stroke-linejoin="round"/>`;
const glint = (x: number, y: number, h: number) => `<path d="M${x} ${y + h}l${h * 0.6}-${h}h3l-${h * 0.6} ${h}z" fill="#fff" opacity=".4"/>`;

/** A driver seen through the window. */
const driver = (x: number, y: number, shirt: string) =>
  `<circle cx="${x}" cy="${y}" r="3.600" fill="#a86b3c"/><path d="M${x - 3.8} ${y - 1}q1-4.500 4.500-3.800t3 2.800q-4-1-7.500 1z" fill="#1a1110"/><path d="M${x - 6} ${y + 10}q0-7 6-7t6.500 7z" fill="${shirt}"/>`;

const headlight = (x: number, y: number) =>
  `<rect x="${x}" y="${y}" width="5" height="6" rx="2" fill="#fff9db" stroke="#adb5bd" stroke-width=".8"/><ellipse cx="${x + 8}" cy="${y + 3}" rx="6" ry="3" fill="#fff3bf" opacity=".35"/>`;

const tailLight = (x: number, y: number) => `<rect x="${x}" y="${y}" width="3.500" height="7" rx="1.200" fill="#e03131" stroke="#8f1d1d" stroke-width=".6"/>`;

const mirror = (x: number, y: number, paint: string) => `<path d="M${x} ${y}h3" stroke="#2b2f36" stroke-width="1.500"/><rect x="${x + 2}" y="${y - 4}" width="4" height="7" rx="1.500" fill="${paint}" stroke="#2b2f36" stroke-width=".8"/>`;

/** Vehicles are drawn facing right, centred on x = 0, with the tyres touching y = 0. */
const bus =
  shadow(74) +
  solid("M-66-10V-52q0-8 8-8H50q9 0 12 9l5 22v16q0 4-4 4H-62q-4 0-4-1z", "#fab005") +
  `<path d="M-60-60h110" stroke="#fff" stroke-width="2" opacity=".7"/>` +
  range(4)
    .map(
      (i) =>
        glass(`M${-60 + i * 23} -52h19v19h-19z`) +
        `<circle cx="${-50 + i * 23}" cy="-40" r="3.600" fill="${["#c68642", "#f1c27d", "#8d5524", "#e0ac69"][i]}"/><path d="M${-55.5 + i * 23} -33q0-5 5.500-5t5.500 5z" fill="${["#e03131", "#1c7ed6", "#2f9e44", "#7048e8"][i]}"/>` +
        glint(-58 + i * 23, -51, 14),
    )
    .join("") +
  glass("M33-52h15q6 0 8 6l5 18H33z") +
  driver(43, -42, "#364fc7") +
  glint(48, -50, 16) +
  `<path d="M31-55V-10M19-55V-10" stroke="#a67100" stroke-width="1"/>` +
  `<rect x="-66" y="-28" width="131" height="3" fill="#212529"/><rect x="-66" y="-17" width="133" height="3" fill="#212529"/>` +
  `<rect x="-26" y="-25" width="34" height="8" fill="#fff"/><text x="-9" y="-18.500" text-anchor="middle" font-size="8" font-weight="700" fill="#c05000">B2OF</text>` +
  `<rect x="-68" y="-10" width="10" height="5" rx="1" fill="#495057"/><rect x="59" y="-10" width="10" height="5" rx="1" fill="#495057"/>` +
  mirror(61, -40, "#fab005") +
  headlight(61, -18) +
  tailLight(-66, -24) +
  wheel(-40, 11) +
  wheel(42, 11);

/** Three wheels, a canvas hood and a driver at the front. */
const auto =
  shadow(42) +
  solid("M-34-10V-30q0-4 4-4h30l6 8h16q4-12 8-12q10 6 12 20v7q0 4-4 4h-64q-4 0-4-3z", "#2b8a3e") +
  `<path d="M-30-32v-16h24v16zM0-30v-18h9q7 1 10 12l2 6z" fill="#23262b"/>` +
  solid("M-35-30Q-37-55-12-55H6q17 0 21 19l-5 2Q18-48 5-48H-14q-16 0-16 18z", "#fcc419") +
  `<path d="M-22-47v16M-9-48v17" stroke="#495057" stroke-width="1.500"/>` +
  driver(8, -37, "#495057") +
  glass("M17-44q6 3 8 14h-8z") +
  `<path d="M14-28l6-3" stroke="#adb5bd" stroke-width="2"/><path d="M-32-18h62" stroke="#fcc419" stroke-width="3"/>` +
  `<rect x="-28" y="-28" width="16" height="7" rx="1" fill="#fff"/><text x="-20" y="-22.500" text-anchor="middle" font-size="5.500" font-weight="700" fill="#212529">AUTO</text>` +
  headlight(30, -20) +
  tailLight(-34, -26) +
  wheel(-20, 9) +
  wheel(25, 8.5);

const taxi =
  shadow(50) +
  solid("M-45-9v-12q0-5 7-6l11-2 10-12q3-3 8-3h17q6 0 9 4l10 12 12 3q6 2 6 9v7q0 3-3 3h-84q-3 0-3-3z", "#fcc419") +
  glass("M-21-29l8-10q2-2 5-2h8v13z") +
  glass("M3-41h6q4 0 6 3l8 10H3z") +
  driver(10, -35, "#2b8a3e") +
  glint(-12, -40, 10) +
  `<path d="M1.500-27v17M-22-26v14M24-26v14" stroke="#8a6700" stroke-width=".9"/><path d="M-15-22h6M8-22h6" stroke="#343a40" stroke-width="1.800" stroke-linecap="round"/>` +
  `<rect x="-11" y="-52" width="24" height="10" rx="2" fill="#212529"/><text transform="translate(2 0) scale(-1 1)" x="1" y="-44.500" text-anchor="middle" font-size="7.500" font-weight="700" fill="#ffd43b">TAXI</text>` +
  range(12)
    .map((i) => `<rect x="${-42 + i * 7}" y="${i % 2 ? -17 : -14}" width="7" height="3" fill="#212529"/>`)
    .join("") +
  `<rect x="-47" y="-10" width="9" height="5" rx="1.500" fill="#495057"/><rect x="39" y="-10" width="9" height="5" rx="1.500" fill="#495057"/>` +
  mirror(17, -30, "#fcc419") +
  headlight(40, -21) +
  tailLight(-45, -22) +
  wheel(-26, 9.5) +
  wheel(27, 9.5);

/** A scooter and its rider, in a helmet. */
const scooter =
  shadow(32) +
  solid("M-28-12q1-14 16-14h9l4 11h9l5-19q6-2 7 2l-2 14q8 1 9 10h-9q-3-8-9-3l-3 4h-20q-3-8-9-7z", "#e8590c") +
  `<rect x="-20" y="-31" width="19" height="6" rx="3" fill="#212529"/>` +
  solid("M-12-30l4-21q2-5 8-3l5 3q3 2 2 7l-3 13z", "#364fc7") +
  `<path d="M-9-29l13 2 4 15" stroke="#343a40" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M7-11h7" stroke="#212529" stroke-width="3.500" stroke-linecap="round"/>` +
  `<path d="M0-48l6 9 10 2" stroke="#364fc7" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="17" cy="-36.500" r="2.500" fill="#c68642"/>` +
  `<path d="M16-33l6 22M16-37l6-3" stroke="#868e96" stroke-width="2.500" stroke-linecap="round" fill="none"/>` +
  `<circle cx="1" cy="-60" r="7" fill="#c68642"/>` +
  solid("M-7-59q-1-11 9-11t9 8h-9l-2 7q-7 0-7-4z", "#c92a2a") +
  `<path d="M3-62h9l-1 3H3z" fill="#343a40" opacity=".8"/>` +
  headlight(19, -30) +
  wheel(-18, 9) +
  wheel(23, 9);

/** A delivery van with a parcel painted on the side. */
const van =
  shadow(54) +
  solid("M-52-10V-52q0-6 6-6H9q6 0 6 6v42z", "#f1f3f5") +
  solid("M17-10v-37h18q5 0 8 5l9 16q2 3 2 7v9z", "#1098ad") +
  glass("M21-43h13q3 0 5 3l8 14H21z") +
  driver(31, -37, "#e8590c") +
  glint(37, -40, 12) +
  `<path d="M-48-58V-10M-14-58V-10M20-25v15" stroke="#adb5bd" stroke-width=".9"/><path d="M24-21h6" stroke="#212529" stroke-width="1.800" stroke-linecap="round"/>` +
  solid("M-33-47h26v25h-26z", "#d9a066") +
  `<path d="M-20-47v25M-33-37h26" stroke="#8a5a2b" stroke-width="2.500"/>` +
  `<path d="M-52-18h66" stroke="#1098ad" stroke-width="4"/>` +
  `<rect x="-54" y="-11" width="9" height="5" rx="1" fill="#495057"/><rect x="47" y="-11" width="9" height="5" rx="1" fill="#495057"/>` +
  mirror(43, -30, "#1098ad") +
  headlight(48, -22) +
  tailLight(-52, -24) +
  wheel(-30, 10) +
  wheel(33, 10);

/** A tall four-wheel drive with luggage on the roof. */
const jeep =
  shadow(50) +
  solid("M-44-10v-31q0-6 6-6h43q5 0 8 4l11 16 17 3q4 1 4 6v18z", "#862e9c") +
  glass("M-38-42h18v15h-18z") +
  glass("M-15-42h18q3 0 5 3l8 12h-31z") +
  driver(10, -35, "#12b886") +
  glint(-33, -41, 11) +
  `<path d="M-17.500-44v32M21-26v14" stroke="#4a1259" stroke-width=".9"/><path d="M-13-21h6" stroke="#212529" stroke-width="1.800" stroke-linecap="round"/>` +
  `<path d="M-37-50h42M-32-47v-3M0-47v-3" stroke="#495057" stroke-width="2"/>` +
  solid("M-31-61h17v11h-17z", "#e8590c") +
  solid("M-12-58h15v8h-15z", "#2f9e44") +
  `<circle cx="-48" cy="-27" r="8" fill="#1b1d21"/><circle cx="-48" cy="-27" r="4" fill="url(#rim)"/>` +
  `<path d="M-37-10a13 13 0 0126 0M13-10a13 13 0 0126 0" stroke="#212529" stroke-width="3" fill="none"/>` +
  mirror(21, -30, "#862e9c") +
  headlight(39, -23) +
  tailLight(-44, -30) +
  wheel(-24, 11) +
  wheel(26, 11);

/**
 * `lane` is "stop" (near side, heading right, waits at the bus stop) or "pass" (far side, heading left).
 * `size` makes each vehicle true to the children beside it (a child is about 37 units tall); the far lane is drawn a
 * little smaller still. `offset` is where in the lane's loop it starts, from 0 to 1; `still` is where it sits without
 * motion.
 */
const vehicle = (lane: "stop" | "pass", offset: number, still: number, size: number, body: string) => {
  const place = lane === "stop" ? `translate(0 765) scale(${size})` : `translate(0 745) scale(${-size * 0.9} ${size * 0.9})`;
  return `<g class="car" data-lane="${lane}" data-offset="${offset}" transform="translate(${still} 0)"><g transform="${place}">${body}</g></g>`;
};

/** Shading shared by the children and the vehicles. */
const PAINT =
  `<defs><linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>` +
  `<linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e7f5ff"/><stop offset=".55" stop-color="#8fc9ef"/><stop offset="1" stop-color="#4c7fa6"/></linearGradient>` +
  `<radialGradient id="rim" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#868e96"/></radialGradient>` +
  `<radialGradient id="shade"><stop offset=".3" stop-color="#000" stop-opacity=".4"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>`;

export const TOWN =
  PAINT +
  `<path d="M-40 668C130 610 290 640 420 662S690 612 830 630s170 34 234 30V768H-40z" fill="#bfe6b4"/>` +
  `<path d="M0 704C130 676 260 694 390 700S650 672 790 688s170 18 234 14V768H0z" fill="#8fd27e"/>` +
  house(22, 72, "#e7f5ff", "#1971c2") +
  tree(122, 0.95, "#3cb54a") +
  block(150, 70, 96, "#ffe8cc", "#e8590c", 3, 3) +
  shop(238, 84) +
  tree(345, 0.8, "#57c463") +
  house(362, 46, "#fff0f6", "#9c36b5") +
  school(424) +
  tree(626, 0.85, "#3cb54a") +
  block(654, 74, 108, "#d3f9d8", "#2b8a3e", 3, 3) +
  house(752, 70, "#fff9db", "#e03131") +
  tree(848, 0.9, "#57c463") +
  block(876, 66, 84, "#e5dbff", "#5f3dc4", 3, 2) +
  tree(982, 1.1, "#3cb54a") +
  // Pavement, road, lane line and the zebra crossing outside the school.
  `<rect y="${GROUND_Y}" width="1024" height="10" fill="#ced4da"/>` +
  `<rect y="726" width="1024" height="42" fill="#4a4f5c"/>` +
  `<path d="M0 748h1024" stroke="#fff" stroke-width="2" stroke-dasharray="22 18" opacity=".8"/>` +
  range(5)
    .map((i) => `<rect x="760" y="${729 + i * 8}" width="30" height="4" fill="#fff" opacity=".85"/>`)
    .join("") +
  busStop(752);

/** Everything on the street that moves. Kept in a drawing of its own, so the still town isn't redrawn with it. */
export const TRAFFIC =
  STUDENTS +
  vehicle("pass", 0.05, 190, 0.7, scooter) +
  vehicle("pass", 0.3, 420, 1.1, van) +
  vehicle("pass", 0.55, 640, 1, jeep) +
  vehicle("pass", 0.8, 900, 1.1, taxi) +
  // Only two wait at the stop, so that the second never catches up with the first.
  vehicle("stop", 0.05, 660, 1.35, bus) +
  vehicle("stop", 0.55, 230, 1, auto);
