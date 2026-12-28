"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "./Icon";
import { send } from "./send";

export default function VisitButton({ childId, name, present }: { childId: string; name: string; present: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const label = present ? "Check out" : "Check in";
  return (
    <button
      className={present ? "a-btn main" : "a-btn"}
      disabled={busy}
      onClick={async () => {
        if (!window.confirm(`${label} ${name} without a parent code?`)) return;
        setBusy(true);
        const reply = await send("/api/admin/visits", "POST", { childId, action: present ? "CHECK_OUT" : "CHECK_IN" });
        if (!reply.ok) window.alert(reply.error);
        router.refresh();
        setBusy(false);
      }}
    >
      <Icon name={present ? "logout" : "login"} size={15} />
      {label}
    </button>
  );
}
