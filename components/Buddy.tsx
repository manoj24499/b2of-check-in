/** The globe guide, drawn in the logo's colours. Decorative. */
export default function Buddy({ size = 100 }: { size?: number }) {
  return (
    <svg className="buddy" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill="#3da9ef" stroke="#333333" strokeWidth="5" />
      <path d="M4.4 56q45.6 -13 91.2 0a46 46 0 0 1 -91.2 0z" fill="#3cb54a" stroke="#333333" strokeWidth="3" />
      <g className="buddy-eyes">
        <circle cx="37" cy="45" r="8" fill="#ffffff" />
        <circle cx="63" cy="45" r="8" fill="#ffffff" />
        <circle cx="38" cy="46" r="4.5" fill="#1b1f22" />
        <circle cx="64" cy="46" r="4.5" fill="#1b1f22" />
      </g>
      <path d="M37 67q13 13 26 0" fill="none" stroke="#1b1f22" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}
