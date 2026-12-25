"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Buddy from "@/components/Buddy";
import Icon from "@/components/Icon";
import { send } from "./send";

const LINKS = [
  ["/admin", "Today", "calendar"],
  ["/admin/history", "History", "clock"],
  ["/admin/families", "Families", "users"],
  ["/admin/tablets", "Tablets", "tablet"],
] as const;

export default function TopBar({ appName }: { appName: string }) {
  const pathname = usePathname();
  const router = useRouter();
  return (
    <header className="a-top">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="a-logo" src="/b2of-logo.png" alt={appName} width={696} height={190} />
      <nav>
        {LINKS.map(([href, label, icon]) => (
          <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>
            <Icon name={icon} />
            {label}
          </Link>
        ))}
      </nav>
      <button
        onClick={async () => {
          await send("/api/admin/logout", "POST");
          router.replace("/admin/login");
        }}
      >
        <Icon name="logout" />
        Sign out
      </button>
      <Buddy size={56} />
    </header>
  );
}
