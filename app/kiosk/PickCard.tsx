import Icon from "@/components/Icon";
import { avatarSrc, type AvatarCode } from "@/lib/avatars";
import { initials } from "@/lib/names";

type Props = {
  /** Position in the list; picks the colour. */
  index: number;
  name: string;
  /** A child's portrait; without one the initials are shown. */
  avatar?: AvatarCode | null;
  detail: string;
  /** "tick" for any number of picks, "radio" for one, "arrow" to move straight on (the grown-up's bold card). */
  mark: "tick" | "radio" | "arrow";
  selected?: boolean;
  disabled?: boolean;
  onClick: () => void;
};

/** Cards take colours in list order, so neighbours never match. */
const COLOURS = 6;

/** A large card for one child or grown-up. */
export default function PickCard({ index, name, avatar, detail, mark, selected, disabled, onClick }: Props) {
  const who = index % COLOURS;
  if (mark === "arrow") {
    return (
      <li>
        <button type="button" className="k-pick k-hello" disabled={disabled} onClick={onClick}>
          <span className="k-medal d" aria-hidden="true">
            {initials(name)}
          </span>
          <span className="k-hello-words">
            <span className="k-hello-hi">Hi there,</span>
            <span className="k-pick-name d">{name}</span>
            <span className="k-pick-tag">{detail}</span>
          </span>
          <span className="k-hello-go">
            <span aria-hidden="true">This is me</span>
            <span className="k-pick-mark arrow" aria-hidden="true">
              <Icon name="next" size={22} />
            </span>
          </span>
        </button>
      </li>
    );
  }
  return (
    <li>
      <button type="button" className={`k-pick is-${who}`} aria-pressed={!!selected} disabled={disabled} onClick={onClick}>
        <span className="k-pick-art">
          <span className="k-medal d" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element -- a small inline drawing */}
            {avatar ? <img src={avatarSrc(avatar)} alt="" /> : initials(name)}
          </span>
        </span>
        <span className="k-pick-name d">{name}</span>
        <span className="k-pick-tag">{detail}</span>
        <span className={`k-pick-mark ${mark}`} aria-hidden="true">
          {selected && <Icon name="check" size={22} />}
        </span>
      </button>
    </li>
  );
}
