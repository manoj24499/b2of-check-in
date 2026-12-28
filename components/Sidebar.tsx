"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Critter from "./Critter";
import Icon from "./Icon";
import Lockup from "./Lockup";
import { send } from "./send";

const LINKS = [
  ["/admin", "Today", "calendar", "c0"],
  ["/admin/history", "History", "clock", "c1"],
  ["/admin/families", "Families", "users", "c2"],
  ["/admin/tablets", "Tablets", "tablet", "c4"],
] as const;

export default function Sidebar({ appName, adminName }: { appName: string; adminName: string }) {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <aside className="a-side">
      <div className="a-brand">
        <Lockup appName={appName} />
      </div>
      <nav>
        {LINKS.map(([href, label, icon, tint]) => (
          <Link key={href} href={href} className={tint} aria-current={pathname === href ? "page" : undefined}>
            <span>
              <Icon name={icon} size={18} />
            </span>
            {label}
          </Link>
        ))}
      </nav>
      <div className="a-user">
        <Critter index={0} />
        <p>
          {adminName}
          <small>B2OF admin</small>
        </p>
        <button
          className="a-btn"
          aria-label="Sign out"
          onClick={async () => {
            await send("/api/admin/logout", "POST");
            router.replace("/admin/login");
          }}
        >
          <Icon name="logout" size={16} />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}
