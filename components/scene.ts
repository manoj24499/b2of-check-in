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
    `<path d="M${mid - 17} ${GROUND_Y}v-26a17 13 0 0134 0v26z" fill="#c05000"/><path d="M${mid} ${GROUND_Y - 39}v39" stroke="#fff4e0" stroke-width="1.5"/>`
  );
};

const tree = (x: number, scale: number, leaf: string) =>
  `<g transform="translate(${x} ${GROUND_Y}) scale(${scale})"><g class="sway" style="animation-delay:-${(x % 30) / 10}s">` +
  `<rect x="-4" y="-30" width="8" height="30" rx="3" fill="#9a6a3f"/><circle cy="-46" r="23" fill="${leaf}"/><circle cx="-14" cy="-34" r="15" fill="${leaf}"/><circle cx="14" cy="-34" r="15" fill="${leaf}"/><circle cx="-7" cy="-52" r="7" fill="#fff" opacity=".25"/></g></g>`;

const busStop = (x: number) =>
  `<path d="M${x} ${GROUND_Y + 8}v-44" stroke="#495057" stroke-width="3"/><rect x="${x - 13}" y="${GROUND_Y - 48}" width="26" height="15" rx="3" fill="#1971c2"/>` +
  `<text x="${x}" y="${GROUND_Y - 37}" text-anchor="middle" font-size="9" font-weight="700" fill="#fff">BUS</text>`;

/* ---------- traffic ---------- */

const wheel = (x: number, r: number) =>
  `<g transform="translate(${x} ${-r})"><circle r="${r}" fill="#212529"/><g class="wheel-hub"><circle r="${r * 0.52}" fill="#dee2e6"/><path d="M${-r * 0.5} 0h${r}M0 ${-r * 0.5}v${r}" stroke="#495057" stroke-width="1.4"/></g></g>`;

/** Vehicles are drawn facing right, centred on x = 0, with the tyres touching y = 0. */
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

const car = (paint: string) =>
  `<ellipse cy="1" rx="44" ry="3.5" fill="#000" opacity=".25"/>` +
  `<path d="M-42-9v-9q0-6 8-7l10-2 9-12q3-3 8-3h16q6 0 9 4l8 11 11 3q5 2 5 8v7q0 3-3 3h-78q-3 0-3-3z" fill="${paint}"/>` +
  `<path d="M-18-27l8-10q2-2 5-2h4v12zM4-39h7q4 0 6 3l6 9H4z" fill="#d0ebff"/>` +
  `<path d="M-40-17h80" stroke="#fff" stroke-width="1.5" opacity=".45"/>` +
  `<rect x="37" y="-18" width="5" height="5" rx="2" fill="#fff3bf"/><rect x="-42" y="-18" width="4" height="5" rx="1" fill="#e03131"/>` +
  wheel(-25, 9) +
  wheel(25, 9);

/**
 * `lane` is "stop" (near side, heading right, waits at the school) or "pass" (far side, heading left).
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
    .map((i) => `<rect x="612" y="${729 + i * 8}" width="30" height="4" fill="#fff" opacity=".85"/>`)
    .join("") +
  busStop(604) +
  vehicle("pass", 0.1, 190, car("#1c7ed6")) +
  vehicle("pass", 0.45, 610, car("#9c36b5")) +
  vehicle("pass", 0.78, 880, car("#2f9e44")) +
  vehicle("stop", 0.02, 520, bus) +
  vehicle("stop", 0.36, 230, car("#e03131")) +
  vehicle("stop", 0.69, 840, car("#f76707"));
