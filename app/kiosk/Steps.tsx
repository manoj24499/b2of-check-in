import Icon from "@/components/Icon";

const LABELS = ["Name", "Child", "Number", "Code"];

/** Where the parent has got to, shown in the header bar. `at` counts from 0. */
export default function Steps({ at }: { at: number }) {
  return (
    <ol className="k-steps" aria-label={`Step ${at + 1} of ${LABELS.length}`}>
      {LABELS.map((label, i) => (
        <li key={label} className={i < at ? "done" : i === at ? "now" : ""} aria-current={i === at ? "step" : undefined}>
          <b aria-hidden="true">{i < at ? <Icon name="check" size={13} /> : i + 1}</b>
          <span>{label}</span>
        </li>
      ))}
    </ol>
  );
}
