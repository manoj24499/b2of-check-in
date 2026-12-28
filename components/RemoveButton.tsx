"use client";

import { useRouter } from "next/navigation";
import Icon from "./Icon";
import { send } from "./send";

type Props = {
  url: string;
  body: object;
  confirm: string;
  /** Show only the bin; give `label` so it can still be read out. */
  icon?: boolean;
  label?: string;
};

export default function RemoveButton({ url, body, confirm, icon, label }: Props) {
  const router = useRouter();
  return (
    <button
      type="button"
      className={icon ? "a-icon" : "a-btn"}
      aria-label={label}
      title={label}
      onClick={async () => {
        if (!window.confirm(confirm)) return;
        const reply = await send(url, "DELETE", body);
        if (!reply.ok) window.alert(reply.error);
        router.refresh();
      }}
    >
      <Icon name="trash" size={15} /> {!icon && "Remove"}
    </button>
  );
}
