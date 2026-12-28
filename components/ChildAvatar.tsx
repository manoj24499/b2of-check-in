"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { avatarSrc, type AvatarCode } from "@/lib/avatars";
import AvatarPicker from "./AvatarPicker";
import Face from "./Face";
import { send } from "./send";

/** The picture at the top of a family card; tapping it changes the child's avatar. */
export default function ChildAvatar({ childId, childName, avatar, index }: { childId: string; childName: string; avatar: AvatarCode | null; index: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function choose(code: AvatarCode) {
    const reply = await send("/api/admin/families", "POST", { avatar: { childId, code } });
    if (!reply.ok) return window.alert(reply.error);
    setOpen(false);
    router.refresh();
  }

  return (
    <>
      <button type="button" className="a-avatar" aria-expanded={open} aria-label={`Choose an avatar for ${childName}`} title="Choose avatar" onClick={() => setOpen(!open)}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a small inline drawing */}
        {avatar ? <img src={avatarSrc(avatar)} alt="" /> : <Face index={index} size={56} />}
      </button>
      {open && <AvatarPicker value={avatar} onChange={choose} label={`Avatar for ${childName}`} />}
    </>
  );
}
