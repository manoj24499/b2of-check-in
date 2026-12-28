// The tablet's sky and step pictures. Static markup with no user input, drawn by <Art />; useKioskMotion.ts moves the
// parts marked rays, glow, float, ping, dot, door and swing.

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** A low morning sun: a soft halo, slow beams and a bright core. */
export const SKY =
  `<defs><radialGradient id="kHalo"><stop offset="0" stop-color="#fff3bf" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd86b" stop-opacity=".45"/><stop offset="1" stop-color="#ffd86b" stop-opacity="0"/></radialGradient>` +
  `<radialGradient id="kSun" cx=".4" cy=".35"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#ffe58a"/><stop offset="1" stop-color="#ffb627"/></radialGradient></defs>` +
  `<g transform="translate(940 140)"><circle class="glow" r="120" fill="url(#kHalo)"/><g class="rays" opacity=".35">` +
  range(12)
    .map((i) => `<path d="M-3-40L0-104 3-40Z" fill="#ffd86b" transform="rotate(${i * 30})"/>`)
    .join("") +
  `</g><circle r="32" fill="url(#kSun)"/></g>`;

const frame = (defs: string, body: string) =>
  `<svg viewBox="0 0 280 220" fill="none"><defs>${defs}<radialGradient id="kFloor"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>` +
  `<ellipse cx="140" cy="203" rx="108" ry="11" fill="url(#kFloor)"/>${body}</svg>`;

const gradient = (id: string, from: string, to: string) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`;

/** A wooden school door that swings open on to a lit hallway. */
const door = frame(
  gradient("kWood", "#c9803f", "#7a4219") + gradient("kLight", "#fff6d5", "#f7b955") + gradient("kBrass", "#fff0b3", "#a8790f"),
  `<rect x="80" y="20" width="120" height="182" rx="5" fill="#5b3413"/><rect x="88" y="28" width="104" height="174" fill="url(#kLight)"/>` +
    `<path d="M88 202l26-44h52l26 44z" fill="#d99a4e" opacity=".55"/>` +
    `<g class="door"><rect x="88" y="28" width="104" height="174" fill="url(#kWood)"/>` +
    `<rect x="101" y="42" width="78" height="62" rx="3" fill="#bfe3fb" stroke="#5b3413" stroke-width="4"/><path d="M106 98l40-52h16l-40 52z" fill="#fff" opacity=".5"/>` +
    `<rect x="101" y="118" width="78" height="68" rx="3" fill="#000" opacity=".12"/><rect x="106" y="123" width="68" height="58" rx="2" stroke="#fff" stroke-opacity=".18" stroke-width="1.5"/>` +
    `<circle cx="180" cy="114" r="6" fill="url(#kBrass)"/></g>`,
);

const backpack = (x: number, id: string, scale: number) =>
  `<g transform="translate(${x} ${200 - 130 * scale}) scale(${scale})"><g class="swing">` +
  `<path d="M28 22C28-4 62-4 62 22" stroke="#2b2f38" stroke-width="7" stroke-linecap="round"/>` +
  `<path d="M6 50C6 24 22 14 45 14s39 10 39 36v66c0 9-6 14-15 14H21c-9 0-15-5-15-14z" fill="url(#${id})"/>` +
  `<path d="M16 34q29-22 58 0" stroke="#000" stroke-opacity=".25" stroke-width="2"/><path d="M14 46q4-22 24-26" stroke="#fff" stroke-opacity=".45" stroke-width="4" stroke-linecap="round"/>` +
  `<rect x="16" y="70" width="58" height="46" rx="12" fill="#000" opacity=".16"/><path d="M22 80h46" stroke="#e9ecef" stroke-width="2" stroke-dasharray="3 2"/><rect x="60" y="78" width="5" height="12" rx="2" fill="#dee2e6"/>` +
  `</g></g>`;

const bags = frame(
  gradient("kBagA", "#ff8a3d", "#b84300") + gradient("kBagB", "#4c9be8", "#1b4f86"),
  backpack(36, "kBagA", 1.2) + backpack(152, "kBagB", 1),
);

const phone = (screen: string) =>
  `<g class="float"><rect x="92" y="14" width="96" height="180" rx="18" fill="url(#kBody)"/><rect x="97" y="19" width="86" height="170" rx="14" fill="url(#kScreen)"/>` +
  `<rect x="124" y="24" width="32" height="8" rx="4" fill="#0b0c0f"/>${screen}<path d="M99 150V36q0-14 14-15h34z" fill="#fff" opacity=".09"/></g>`;

const phoneDefs = gradient("kBody", "#5b616e", "#111214") + gradient("kScreen", "#24405f", "#101c2b");

/** A phone with signal rings, waiting for the parent to choose a number. */
const contacts = frame(
  phoneDefs,
  range(2)
    .map(() => `<circle class="ping" cx="140" cy="86" r="62" stroke="#f06400" stroke-width="2"/>`)
    .join("") +
    phone(
      `<circle cx="140" cy="74" r="22" fill="#f06400"/><circle cx="140" cy="68" r="8" fill="#fff"/><path d="M125 87q15-18 30 0" fill="#fff"/>` +
        range(3)
          .map((i) => `<rect x="108" y="${112 + i * 22}" width="64" height="16" rx="8" fill="#fff" opacity="${0.22 - i * 0.05}"/>`)
          .join(""),
    ),
);

/** The same phone, with the text message arriving. */
const message = frame(
  phoneDefs,
  phone(
    `<g class="swing"><rect x="104" y="62" width="100" height="54" rx="12" fill="#fff"/><rect x="113" y="72" width="16" height="16" rx="5" fill="#f06400"/><rect x="135" y="74" width="52" height="5" rx="2.5" fill="#adb5bd"/><rect x="135" y="83" width="34" height="5" rx="2.5" fill="#dee2e6"/>` +
      range(6)
        .map((i) => `<circle class="dot" cx="${118 + i * 14}" cy="102" r="4" fill="#212529"/>`)
        .join("") +
      `</g>`,
  ),
);

/** One picture for each step: name, children, contact number, code. */
export const SCENES = [door, bags, contacts, message];
