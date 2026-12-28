import Critter, { CRITTER_COUNT } from "./Critter";

/** A child's animal friend on its coloured tile. `index` is the child's place in the name-sorted list. */
export default function Face({ index, size = 52 }: { index: number; size?: number }) {
  const who = index % CRITTER_COUNT;
  return (
    <span className={`a-face c${who}`} style={{ width: size, height: size, borderRadius: Math.round(size * 0.3) }}>
      <Critter index={who} />
    </span>
  );
}
