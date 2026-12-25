"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

export interface SiteNavLink {
  href: string;
  label: string;
  /** Tandai aktif hanya saat path persis sama (mis. beranda area). */
  exact?: boolean;
}

interface SiteNavProps {
  links: SiteNavLink[];
  className?: string;
  onNavigate?: () => void;
  vertical?: boolean;
}

function aktif(pathname: string, link: SiteNavLink): boolean {
  if (link.exact) {
    return pathname === link.href;
  }

  if (link.href === "/") {
    return pathname === "/";
  }

  return pathname === link.href || pathname.startsWith(`${link.href}/`);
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
      <ul className={vertical ? "flex flex-col gap-1" : "flex items-center gap-1"}>
        {links.map((link) => {
          const current = aktif(pathname, link);

          return (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={onNavigate}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-9 items-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-paper",
                  vertical
                    ? "w-full px-3 py-2"
                    : "px-3 py-1.5",
                  current
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
                )}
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
