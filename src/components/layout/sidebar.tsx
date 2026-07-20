"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HOTEL_PROPERTIES, RESTAURANT_PROPERTIES } from "@/lib/hotels";

interface NavItem {
  href: string;
  label: string;
  icon: string;
  exact?: boolean;
}

const MAIN_NAV: NavItem[] = [
  { href: "/dashboard", label: "Executive Overview", icon: "▦", exact: true },
  { href: "/dashboard/topics", label: "Feedback Topics", icon: "◷" },
  { href: "/dashboard/tasks", label: "Improvement Tasks", icon: "✓" },
  { href: "/dashboard/reviews", label: "Review Explorer", icon: "❝" },
];

function isActive(pathname: string, item: { href: string; exact?: boolean }) {
  return item.exact ? pathname === item.href : pathname.startsWith(item.href);
}

export function Sidebar() {
  const pathname = usePathname();

  const linkClass = (active: boolean) =>
    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
      active
        ? "bg-brand-soft font-semibold text-brand-strong"
        : "text-muted hover:bg-surface-muted hover:text-foreground"
    }`;

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-surface md:flex">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-base font-bold text-white">
          リ
        </span>
        <div className="leading-tight">
          <p className="text-sm font-semibold text-foreground">Guest Feedback</p>
          <p className="text-xs text-muted">Chiang Mai Collection</p>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-3 py-2">
        {MAIN_NAV.map((item) => (
          <Link key={item.href} href={item.href} className={linkClass(isActive(pathname, item))}>
            <span className="w-4 text-center text-base" aria-hidden>
              {item.icon}
            </span>
            {item.label}
          </Link>
        ))}

        <p className="px-3 pt-5 pb-1 text-[11px] font-semibold tracking-wide text-faint uppercase">
          Hotels
        </p>
        {HOTEL_PROPERTIES.map((hotel) => {
          const href = `/dashboard/hotels/${hotel.id}`;
          return (
            <Link key={hotel.id} href={href} className={linkClass(pathname === href)}>
              <span className="w-4 text-center text-base" aria-hidden>
                ◇
              </span>
              {hotel.name}
            </Link>
          );
        })}

        <p className="px-3 pt-5 pb-1 text-[11px] font-semibold tracking-wide text-faint uppercase">
          Restaurants
        </p>
        {RESTAURANT_PROPERTIES.map((r) => {
          const href = `/dashboard/hotels/${r.id}`;
          return (
            <Link key={r.id} href={href} className={linkClass(pathname === href)}>
              <span className="w-4 text-center text-base" aria-hidden>
                ◆
              </span>
              {r.name === "Glyn Chiangmai Thai Cuisine" ? "Glyn Thai Cuisine" : r.name}
            </Link>
          );
        })}

        <p className="px-3 pt-5 pb-1 text-[11px] font-semibold tracking-wide text-faint uppercase">
          Settings
        </p>
        <Link
          href="/settings/sources"
          className={linkClass(pathname.startsWith("/settings/sources"))}
        >
          <span className="w-4 text-center text-base" aria-hidden>
            ⚙
          </span>
          Review Sources
        </Link>
      </nav>

      <div className="border-t border-border px-5 py-4 text-xs text-faint">
        Prototype · real reviews
      </div>
    </aside>
  );
}
