/**
 * The check-in tablet's street: clouds, the hot-air balloon, the town and its traffic.
 * Plain SVG strings; useSceneMotion.ts moves the parts marked cloud, balloon-body, flame and car.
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

/** Envelope panels, outermost first: each is narrower than the last, which reads as a round surface. */
const GORES = [
  [44, "#d9480f"],
  [35, "#ffb627"],
  [24, "#f76707"],
  [12, "#ffd43b"],
] as const;

const gore = (w: number, fill: string) =>
  `<path d="M0-54C${w * 1.3}-54 ${w * 1.18}-4 ${w * 0.26} 40H${-w * 0.26}C${-w * 1.18}-4 ${-w * 1.3}-54 0-54Z" fill="${fill}"/>`;

export const BALLOON =
  `<g class="balloon"><g transform="translate(505 130)"><g class="balloon-body">` +
  `<defs><radialGradient id="balloonShade" cx=".34" cy=".28" r=".78"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#4a1500" stop-opacity=".45"/></radialGradient></defs>` +
  GORES.map(([w, fill]) => gore(w, fill)).join("") +
  gore(44, "url(#balloonShade)") +
  // The skirt, burner flame, ropes and wicker basket.
  `<path d="M-12 40H12L8 49H-8Z" fill="#a83c06"/>` +
  `<g class="flame"><path d="M0 49C-5 56-3 61 0 63C3 61 5 56 0 49Z" fill="#ffd43b"/></g>` +
  `<path d="M-8 49L-11 68M8 49L11 68M-3 49L-4 68M3 49L4 68" stroke="#6b4a2b" stroke-width="1" fill="none"/>` +
  `<path d="M-13 68H13L10 85H-10Z" fill="#a9713d"/>` +
  `<path d="M-12 73H12M-11 78H11M-6 68L-5 85M0 68V85M6 68L5 85" stroke="#7c4f27" stroke-width="1" fill="none"/>` +
  `<rect x="-14" y="66" width="28" height="4" rx="2" fill="#6b4a2b"/>` +
  `</g></g></g>`;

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
    `<path d="M${mid} ${GROUND_Y - 112}v-24" stroke="#343a40" stroke-width="2.5"/>` +
    `<g transform="translate(${mid + 1} ${GROUND_Y - 135})"><path class="flag" d="M0 0q8-4 15 0t13 0v13q-6 4-13 0t-15 0z" fill="#3cb54a"/></g>` +
    `<rect x="${x}" y="${GROUND_Y - 80}" width="${w}" height="80" fill="#fff4e0"/>` +
    `<path d="M${x - 8} ${GROUND_Y - 78}L${mid} ${GROUND_Y - 116}L${x + w + 8} ${GROUND_Y - 78}Z" fill="#f06400"/>` +
    `<circle cx="${mid}" cy="${GROUND_Y - 92}" r="9" fill="#fff"/><path d="M${mid} ${GROUND_Y - 97}v5h4" stroke="#111214" stroke-width="1.6" fill="none"/>` +
    // The school's own logo on a signboard over the door.
    `<rect x="${mid - 57}" y="${GROUND_Y - 76}" width="114" height="34" rx="4" fill="#fff" stroke="#c05000" stroke-width="2"/>` +
    `<image href="/b2of-logo.png" x="${mid - 52}" y="${GROUND_Y - 73}" width="104" height="28" preserveAspectRatio="xMidYMid meet"/>` +
    windows(x + 12, GROUND_Y - 34, 2, 1, 24, 0, 16, 18) +
    windows(x + w - 52, GROUND_Y - 34, 2, 1, 24, 0, 16, 18) +
    `<path d="M${mid - 17} ${GROUND_Y}v-28a17 13 0 0134 0v28z" fill="#3d2314" stroke="#c05000" stroke-width="2"/>` +
    `<path d="M${mid - 17} ${GROUND_Y}v-32l7 4v30zM${mid + 17} ${GROUND_Y}v-32l-7 4v30z" fill="#c05000"/>`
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

/** A leg or an arm that swings from its top end; `side` decides which half of the step it is in. */
const limb = (x: number, y: number, side: "a" | "b", kind: "leg" | "arm", look: Look, extra = "") => {
  const covered = kind === "leg" && look.wear === "trousers";
  const cloth = kind === "leg" ? look.bottom : look.top;
  return (
    `<g transform="translate(${x} ${y})"><g class="${kind} ${side}">` +
    (kind === "leg"
      ? `<path d="M0 0v7" stroke="${look.wear === "dress" || look.wear === "skirt" ? look.skin : cloth}" stroke-width="3.6" stroke-linecap="round"/><path d="M0 7v5" stroke="${covered ? cloth : look.skin}" stroke-width="${covered ? 3.4 : 2.6}"/><path d="M-1 12.500h4" stroke="${look.shoes}" stroke-width="3" stroke-linecap="round"/>`
      : `<path d="M0 0v5" stroke="${cloth}" stroke-width="3" stroke-linecap="round"/><path d="M0 5v5" stroke="${look.skin}" stroke-width="2.3" stroke-linecap="round"/>`) +
    extra +
    `</g></g>`
  );
};

const hairdo = ({ hair, style }: Look) => {
  const top = `<path d="M-5.4-32q-1-8 6-7.500 6 .2 5.600 5.500-3-3-7.500-2.500l-1.500 5z" fill="${hair}"/>`;
  switch (style) {
    case "spiky":
      return `<path d="M-5.6-33l1-6 2 2 2-5 2.500 4 3-3.500.5 4 2.500-.5-1.500 5q-5-4-11 1z" fill="${hair}"/>`;
    case "ponytail":
      return top + `<path d="M-4.500-36q-8 0-6 11 1-6 6-7z" fill="${hair}"/><circle cx="-5" cy="-36" r="1.6" fill="#f06595"/>`;
    case "bun":
      return top + `<circle cx="-2.500" cy="-40.500" r="3.2" fill="${hair}"/>`;
    case "curly":
      return [[-5, -34], [-4, -37.5], [-1, -39.5], [2.5, -39.5], [5, -37], [-5.5, -30.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${hair}"/>`).join("");
    case "braids":
      return top + `<path d="M-4.500-34q-4 5-2 12M-2-31q-2 4-.5 8" stroke="${hair}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-dasharray="3 .8"/>`;
    case "cap":
      return `<path d="M-5.6-31v-3l2.500 1z" fill="${hair}"/><path d="M-5.6-34q0-6 6-6t6 5.500h-12z" fill="#e8590c"/><path d="M5-35h6q1 2-1 2h-6z" fill="#c92a2a"/>`;
    default:
      return top;
  }
};

/** A child drawn facing right with the shoes at y = 0. */
const child = (look: Look) => {
  const { skin, top, bottom, wear, bag, glasses, stripes, holds } = look;
  const carried =
    holds === "lunchbox"
      ? `<rect x="-3" y="10" width="7" height="6" rx="1.5" fill="#12b886"/><path d="M-1 10q1.500-2.500 3 0" stroke="#087f5b" stroke-width="1" fill="none"/>`
      : holds === "balloon"
        ? `<path d="M0 10q9-14 6-30" stroke="#868e96" stroke-width=".6" fill="none"/><ellipse cx="6" cy="-26" rx="5.500" ry="7" fill="#f03e3e"/><ellipse cx="4" cy="-28.500" rx="1.4" ry="2.2" fill="#fff" opacity=".5"/>`
        : holds === "ball"
          ? `<circle cx="1" cy="13" r="3.8" fill="#ff922b" stroke="#a84300" stroke-width=".7"/><path d="M-2.800 13h7.600M1 9.200v7.600" stroke="#a84300" stroke-width=".6"/>`
          : "";
  return (
    `<ellipse cy=".8" rx="8" ry="1.6" fill="#000" opacity=".22"/>` +
    limb(-1, -14, "b", "leg", look) +
    limb(1, -24, "b", "arm", look) +
    (bag ? `<rect x="-10" y="-26" width="7" height="12" rx="3" fill="${bag}"/><rect x="-10" y="-20" width="5" height="5" rx="1.5" fill="#000" opacity=".18"/>` : "") +
    `<path d="M-4-26q0-2 4-2t4 2l1 12h-10z" fill="${top}"/>` +
    (stripes ? `<path d="M-4.300-23h8.800M-4.600-19h9.400" stroke="${stripes}" stroke-width="1.6"/>` : "") +
    (wear === "dress"
      ? `<path d="M-5-18h10l3 9h-16z" fill="${top}"/>`
      : wear === "skirt"
        ? `<path d="M-5-17h10l2.500 7h-15z" fill="${bottom}"/>`
        : `<rect x="-5" y="-16" width="10" height="4" rx="1" fill="${bottom}"/>`) +
    (bag ? `<path d="M-3-27l5 11" stroke="${bag}" stroke-width="1.6"/>` : "") +
    limb(1, -14, "a", "leg", look) +
    limb(0, -24, "a", "arm", look, carried) +
    `<circle cx=".5" cy="-33" r="5.600" fill="${skin}"/>` +
    hairdo(look) +
    `<circle cx="3" cy="-32.500" r=".9" fill="#212529"/><path d="M2-29.800q1.500 1 2.800-.3" stroke="#212529" stroke-width=".7" fill="none"/>` +
    (glasses ? `<circle cx="3.200" cy="-32.500" r="2.3" fill="none" stroke="#212529" stroke-width=".7"/><path d="M.9-33l-4-.5" stroke="#212529" stroke-width=".7"/>` : "")
  );
};

/**
 * Children walk in from off the edge of the drawing to the school door. `offset` is how far through that walk a child
 * begins, 0 to 1; `still` is where they stand without motion.
 */
const student = (side: "left" | "right", offset: number, still: number, look: Look) => {
  const from = side === "left" ? -30 : 1054;
  const y = GROUND_Y + 7;
  return (
    `<g class="student" data-from="${from}" data-offset="${offset}" data-y="${y}" transform="translate(${still} ${y})">` +
    `<g transform="scale(${(side === "left" ? 1 : -1) * look.size * 1.12} ${look.size * 1.12})">${child(look)}</g></g>`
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

const wheel = (x: number, r: number) =>
  `<g transform="translate(${x} ${-r})"><circle r="${r}" fill="#212529"/><g class="wheel-hub"><circle r="${r * 0.52}" fill="#dee2e6"/><path d="M${-r * 0.5} 0h${r}M0 ${-r * 0.5}v${r}" stroke="#495057" stroke-width="1.4"/></g></g>`;

/** Vehicles are drawn facing right, centred on x = 0, with the tyres touching y = 0. */
const shadow = (rx: number) => `<ellipse cy="1" rx="${rx}" ry="3.500" fill="#000" opacity=".25"/>`;

const bus =
  `<ellipse cy="1" rx="70" ry="4" fill="#000" opacity=".25"/>` +
  `<path d="M-66-12v-34q0-9 9-9H52q9 0 11 9l4 20v14q0 4-4 4h-125q-4 0-4-4z" fill="#ffc53d"/>` +
  range(4)
    .map((i) => `<rect x="${-58 + i * 24}" y="-48" width="19" height="17" rx="3" fill="#d0ebff"/><circle cx="${-48.5 + i * 24}" cy="-37" r="5" fill="${["#f06400", "#3da9ef", "#3cb54a", "#c2255c"][i]}"/>`)
    .join("") +
  `<path d="M40-48h13q6 0 7 6l3 13H40z" fill="#d0ebff"/>` +
  `<rect x="-66" y="-24" width="132" height="4" fill="#212529" opacity=".7"/>` +
  `<rect x="-22" y="-19" width="30" height="10" rx="2" fill="#fff"/><text x="-7" y="-11" text-anchor="middle" font-size="8.5" font-weight="700" fill="#c05000">B2OF</text>` +
  `<rect x="61" y="-17" width="6" height="6" rx="2" fill="#fff"/><rect x="-66" y="-19" width="4" height="7" rx="1" fill="#e03131"/>` +
  wheel(-40, 11) +
  wheel(42, 11);

/** Three wheels, a canvas hood and a driver at the front. */
const auto =
  shadow(40) +
  `<path d="M-34-12v-20q0-18 22-18h16q16 0 20 16l12 16v8q0 4-5 4h-60q-5 0-5-6z" fill="#2f9e44"/>` +
  `<path d="M-34-30q0-22 24-22h14q18 0 22 18l-6 1q-3-13-16-13h-14q-18 0-18 16z" fill="#ffd43b"/>` +
  `<path d="M-24-40h20v22h-20zM2-40h8q8 1 10 14l2 8H2z" fill="#343a40"/>` +
  `<circle cx="9" cy="-32" r="4.500" fill="#c68642"/><path d="M3-19q0-9 7-9t6 9z" fill="#1c7ed6"/>` +
  `<path d="M-34-17h66" stroke="#ffd43b" stroke-width="3"/><circle cx="33" cy="-14" r="3" fill="#fff3bf"/>` +
  wheel(-20, 9) +
  wheel(25, 8);

const taxi =
  shadow(46) +
  `<path d="M-44-9v-12q0-5 7-6l9-1 9-12q3-3 8-3h18q6 0 9 4l9 11 11 3q6 2 6 9v7q0 3-3 3h-80q-3 0-3-3z" fill="#fcc419"/>` +
  `<path d="M-18-28l8-10q2-2 5-2h6v12zM6-40h5q4 0 6 3l7 9H6z" fill="#d0ebff"/>` +
  `<rect x="-10" y="-50" width="24" height="9" rx="2" fill="#212529"/><text x="2" y="-43" text-anchor="middle" font-size="7.500" font-weight="700" fill="#ffd43b">TAXI</text>` +
  range(12)
    .map((i) => `<rect x="${-42 + i * 7}" y="${i % 2 ? -18 : -15}" width="7" height="3" fill="#212529"/>`)
    .join("") +
  `<rect x="40" y="-19" width="5" height="5" rx="2" fill="#fff"/>` +
  wheel(-26, 9) +
  wheel(27, 9);

/** A scooter and its rider, in a helmet. */
const scooter =
  shadow(28) +
  `<path d="M-24-12q0-12 14-12h8l4 10h10l6-20h6l-2 24h-44q-2 0-2-2z" fill="#e8590c"/>` +
  `<rect x="-18" y="-28" width="18" height="5" rx="2.500" fill="#212529"/>` +
  `<path d="M-10-28l4-20q1-4 6-3l5 2q3 2 2 6l-3 12 10 3 3 14h-5l-3-10-12-2z" fill="#364fc7"/>` +
  `<path d="M2-44l14 8" stroke="#364fc7" stroke-width="4.500" stroke-linecap="round"/><circle cx="17" cy="-35" r="2.500" fill="#c68642"/>` +
  `<circle cx="1" cy="-57" r="7" fill="#c68642"/><path d="M-7-57q0-10 9-10t8 9h-9l-2 6q-6 0-6-5z" fill="#c92a2a"/>` +
  `<path d="M16-38l4-6h6" stroke="#495057" stroke-width="2.500" fill="none"/>` +
  wheel(-16, 8) +
  wheel(22, 8);

/** A delivery van with a parcel painted on the side. */
const van =
  shadow(50) +
  `<path d="M-50-10v-42q0-5 5-5h58q5 0 5 5v42z" fill="#f1f3f5"/><path d="M20-44h14q5 0 8 5l8 14q2 2 2 6v9H20z" fill="#1098ad"/>` +
  `<path d="M24-40h10q3 0 5 3l7 12H24z" fill="#d0ebff"/>` +
  `<rect x="-30" y="-46" width="24" height="24" rx="2" fill="#d9a066"/><path d="M-18-46v24M-30-37h24" stroke="#8a5a2b" stroke-width="2.500"/>` +
  `<path d="M-50-17h70" stroke="#1098ad" stroke-width="4"/><rect x="47" y="-20" width="5" height="5" rx="2" fill="#fff3bf"/>` +
  wheel(-30, 10) +
  wheel(32, 10);

/** A tall four-wheel drive with luggage on the roof. */
const jeep =
  shadow(46) +
  `<path d="M-42-10v-30q0-6 6-6h42q5 0 8 4l10 16 16 3q4 1 4 6v17z" fill="#862e9c"/>` +
  `<path d="M-36-40h18v14h-18zM-12-40h16q3 0 5 3l7 11h-28z" fill="#d0ebff"/>` +
  `<path d="M-34-48h40" stroke="#495057" stroke-width="2.500"/><rect x="-30" y="-57" width="16" height="9" rx="2" fill="#e8590c"/><rect x="-12" y="-55" width="14" height="7" rx="2" fill="#2f9e44"/>` +
  `<circle cx="-46" cy="-26" r="7" fill="#212529"/><circle cx="-46" cy="-26" r="3" fill="#dee2e6"/><rect x="39" y="-21" width="5" height="6" rx="1" fill="#fff3bf"/>` +
  wheel(-24, 11) +
  wheel(26, 11);

/**
 * `lane` is "stop" (near side, heading right, waits at the bus stop) or "pass" (far side, heading left).
 * `offset` is where in the lane's loop the vehicle starts, from 0 to 1; `still` is where it sits without motion.
 */
const vehicle = (lane: "stop" | "pass", offset: number, still: number, body: string) =>
  `<g class="car" data-lane="${lane}" data-offset="${offset}" transform="translate(${still} 0)">` +
  `<g transform="translate(0 ${lane === "stop" ? 765 : 745}) ${lane === "stop" ? "" : "scale(-0.78 0.78)"}">${body}</g></g>`;

export const TOWN =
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
  busStop(752) +
  STUDENTS +
  vehicle("pass", 0.1, 190, scooter) +
  vehicle("pass", 0.45, 610, van) +
  vehicle("pass", 0.78, 880, jeep) +
  vehicle("stop", 0.02, 680, bus) +
  vehicle("stop", 0.36, 230, auto) +
  vehicle("stop", 0.69, 840, taxi);
