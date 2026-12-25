"use client";

import { useRouter } from "next/navigation";
import Icon from "./Icon";
import { send } from "./send";

export default function RemoveButton({ url, body, confirm }: { url: string; body: object; confirm: string }) {
  const router = useRouter();
  return (
    <button
      className="a-link"
      onClick={async () => {
        if (!window.confirm(confirm)) return;
        const reply = await send(url, "DELETE", body);
        if (!reply.ok) window.alert(reply.error);
        router.refresh();
      }}
    >
      <Icon name="trash" /> Remove
    </button>
  );
}
