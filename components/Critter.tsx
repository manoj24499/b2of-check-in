const INK = "#111214";

const eyes = (y = 52) => (
  <g className="critter-eyes">
    <circle cx="39" cy={y} r="4.6" fill={INK} />
    <circle cx="61" cy={y} r="4.6" fill={INK} />
    <circle cx="40.5" cy={y - 1.5} r="1.5" fill="#fff" />
    <circle cx="62.5" cy={y - 1.5} r="1.5" fill="#fff" />
  </g>
);
const cheeks = (
  <g fill="#ff8fa3" opacity="0.55">
    <circle cx="29" cy="63" r="6" />
    <circle cx="71" cy="63" r="6" />
  </g>
);
const smile = (y = 66) => <path d={`M42 ${y}q8 8 16 0`} fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />;

/** Animal friends: each card gets one, so the choices are easy to tell apart at a glance. */
const CRITTERS = [
  {
    name: "fox",
    art: (
      <>
        <path d="M16 46L20 10l26 20zM84 46L80 10 54 30z" fill="#f06400" />
        <circle cx="50" cy="55" r="34" fill="#ff8a2b" />
        <path d="M18 62q16-6 32 10 16-16 32-10-8 27-32 27T18 62z" fill="#fff" />
        {eyes()}
        <ellipse cx="50" cy="65" rx="5" ry="4" fill={INK} />
        {smile(71)}
      </>
    ),
  },
  {
    name: "panda",
    art: (
      <>
        <circle cx="23" cy="27" r="13" fill={INK} />
        <circle cx="77" cy="27" r="13" fill={INK} />
        <circle cx="50" cy="55" r="34" fill="#fff" />
        <ellipse cx="38" cy="52" rx="10" ry="12" fill={INK} />
        <ellipse cx="62" cy="52" rx="10" ry="12" fill={INK} />
        <g className="critter-eyes">
          <circle cx="39" cy="51" r="4.5" fill="#fff" />
          <circle cx="61" cy="51" r="4.5" fill="#fff" />
        </g>
        {cheeks}
        <ellipse cx="50" cy="64" rx="5" ry="3.5" fill={INK} />
        {smile(70)}
      </>
    ),
  },
  {
    name: "frog",
    art: (
      <>
        <circle cx="32" cy="28" r="15" fill="#3cb54a" />
        <circle cx="68" cy="28" r="15" fill="#3cb54a" />
        <ellipse cx="50" cy="58" rx="36" ry="31" fill="#4cc75a" />
        <circle cx="32" cy="28" r="9" fill="#fff" />
        <circle cx="68" cy="28" r="9" fill="#fff" />
        <g className="critter-eyes">
          <circle cx="33" cy="29" r="4.6" fill={INK} />
          <circle cx="67" cy="29" r="4.6" fill={INK} />
        </g>
        {cheeks}
        <path d="M34 62q16 16 32 0" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      </>
    ),
  },
  {
    name: "bunny",
    art: (
      <>
        <ellipse cx="35" cy="24" rx="10" ry="23" fill="#fff" />
        <ellipse cx="65" cy="24" rx="10" ry="23" fill="#fff" />
        <ellipse cx="35" cy="24" rx="4.500" ry="16" fill="#ffb3c1" />
        <ellipse cx="65" cy="24" rx="4.500" ry="16" fill="#ffb3c1" />
        <circle cx="50" cy="60" r="31" fill="#fff" />
        {eyes(56)}
        {cheeks}
        <path d="M46 63h8l-4 5z" fill="#ff8fa3" />
        {smile(70)}
      </>
    ),
  },
  {
    name: "bear",
    art: (
      <>
        <circle cx="23" cy="28" r="13" fill="#a8743f" />
        <circle cx="77" cy="28" r="13" fill="#a8743f" />
        <circle cx="23" cy="28" r="6" fill="#e8c39a" />
        <circle cx="77" cy="28" r="6" fill="#e8c39a" />
        <circle cx="50" cy="55" r="34" fill="#bd864e" />
        <ellipse cx="50" cy="68" rx="17" ry="13" fill="#f3d9b8" />
        {eyes(49)}
        <ellipse cx="50" cy="62" rx="6" ry="4.500" fill={INK} />
        {smile(71)}
      </>
    ),
  },
  {
    name: "chick",
    art: (
      <>
        <path d="M50 22q-8-16 4-18-4 8 6 8-2 8-10 10z" fill="#ffb300" />
        <circle cx="50" cy="55" r="34" fill="#ffd23f" />
        {eyes(49)}
        {cheeks}
        <path d="M41 62h18L50 73z" fill="#f06400" />
      </>
    ),
  },
];

/** Cards take animals in list order, so neighbours never match (brothers and sisters included). */
export const CRITTER_COUNT = CRITTERS.length;

export default function Critter({ index }: { index: number }) {
  return (
    <svg className={`critter is-${CRITTERS[index].name}`} viewBox="0 0 100 100" aria-hidden="true">
      {CRITTERS[index].art}
    </svg>
  );
}
