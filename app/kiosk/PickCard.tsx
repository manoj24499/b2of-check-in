import Critter, { CRITTER_COUNT } from "@/components/Critter";
import Icon from "@/components/Icon";

type Props = {
  /** Position in the list; picks the animal and colour. */
  index: number;
  name: string;
  detail: string;
  /** "tick" for any number of picks, "radio" for one, "arrow" to move straight on. */
  mark: "tick" | "radio" | "arrow";
  selected?: boolean;
  disabled?: boolean;
  onClick: () => void;
};

/** A large card for one child or grown-up. */
export default function PickCard({ index, name, detail, mark, selected, disabled, onClick }: Props) {
  const who = index % CRITTER_COUNT;
  return (
    <li>
      <button type="button" className={`k-pick is-${who}`} aria-pressed={mark === "arrow" ? undefined : !!selected} disabled={disabled} onClick={onClick}>
        <span className="k-pick-art">
          <Critter index={who} />
        </span>
        <span className="k-pick-name d">{name}</span>
        <span className="k-pick-tag">{detail}</span>
        <span className={`k-pick-mark ${mark}`} aria-hidden="true">
          {mark === "arrow" ? <Icon name="next" size={20} /> : selected && <Icon name="check" size={22} />}
        </span>
      </button>
    </li>
  );
}
