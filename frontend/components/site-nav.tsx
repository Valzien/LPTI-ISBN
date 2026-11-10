"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface SiteNavProps {
  links: { href: string; label: string }[];
  className?: string;
  onNavigate?: () => void;
  vertical?: boolean;
}

function aktif(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Navigasi publik dengan penanda halaman aktif. */
export function SiteNav({
  links,
  className = "",
  onNavigate,
  vertical = false,
}: SiteNavProps) {
  const pathname = usePathname();

  return (
    <nav className={className} aria-label="Navigasi utama">
      <ul
        className={
          vertical
            ? "flex flex-col"
            : "flex items-center gap-1 lg:gap-2"
        }
      >
        {links.map((link) => {
          const current = aktif(pathname, link.href);

          return (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={onNavigate}
                aria-current={current ? "page" : undefined}
                className={
                  vertical
                    ? `flex min-h-11 w-full items-center justify-between border-b border-border text-sm font-semibold transition-colors hover:text-press-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset ${
                        current ? "text-press-red" : "text-foreground"
                      }`
                    : `relative inline-flex min-h-9 items-center px-2 text-xs font-semibold tracking-[0.08em] uppercase transition-colors hover:text-press-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-paper lg:px-3 ${
                        current
                          ? "text-ink after:absolute after:inset-x-2 after:-bottom-px after:h-0.5 after:bg-press-red lg:after:inset-x-3"
                          : "text-muted-foreground"
                      }`
                }
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
