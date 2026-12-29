"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Icon from "./Icon";
import Lockup from "./Lockup";
import { send } from "./send";
import { initials } from "@/lib/names";

const LINKS = [
  ["/admin", "Today", "calendar"],
  ["/admin/history", "History", "clock"],
  ["/admin/families", "Families", "users"],
  ["/admin/tablets", "Tablets", "tablet"],
] as const;

export default function Sidebar({ appName, adminName }: { appName: string; adminName: string }) {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <aside className="a-side">
      <div className="a-brand">
        <Lockup appName={appName} />
      </div>
      <nav aria-label="Staff pages">
        {LINKS.map(([href, label, icon]) => (
          <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>
            <Icon name={icon} size={18} />
            {label}
          </Link>
        ))}
      </nav>
      <div className="a-user">
        <b aria-hidden="true">{initials(adminName)}</b>
        <p>
          {adminName}
          <small>B2OF admin</small>
        </p>
        <button
          className="a-out"
          aria-label="Sign out"
          onClick={async () => {
            await send("/api/admin/logout", "POST");
            router.replace("/admin/login");
          }}
        >
          <Icon name="logout" size={18} />
        </button>
      </div>
    </aside>
  );
}
