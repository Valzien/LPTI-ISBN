import Link from "next/link";

import { AreaMobileNav } from "@/components/area-mobile-nav";
import { IsbnMark } from "@/components/isbn-mark";
import { SiteNav } from "@/components/site-nav";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/session";

const ISBN_NAV = [
  { href: "/isbn", label: "Beranda", exact: true },
  { href: "/isbn/panduan", label: "Alur & persyaratan" },
  { href: "/isbn/dashboard", label: "Status" },
];

/** Header area Layanan ISBN — tanpa keranjang, katalog, atau menu toko. */
export async function IsbnHeader() {
  const user = await getCurrentUser();
  const isAdmin = user?.role === "admin" || user?.role === "super_admin";

  const nav = isAdmin
    ? [
        { href: "/isbn", label: "Beranda", exact: true },
        { href: "/isbn/panduan", label: "Alur & persyaratan" },
        { href: "/admin/pengajuan", label: "Pengajuan" },
      ]
    : ISBN_NAV;

  const masuk = isAdmin
    ? { href: "/admin", label: "Meja admin" }
    : user
      ? { href: "/isbn/dashboard", label: "Dashboard" }
      : { href: "/masuk?redirect=/isbn/dashboard", label: "Masuk" };

  const utama = isAdmin
    ? { href: "/admin/pengajuan", label: "Buka pengajuan" }
    : {
        href: user ? "/isbn/pengajuan/baru" : "/daftar",
        label: "Mulai pengajuan",
      };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-sheet/95 backdrop-blur supports-[backdrop-filter]:bg-sheet/80">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4">
        <Link
          href="/isbn"
          className="flex shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sheet"
          aria-label="LPTI-ISBN, beranda layanan ISBN"
        >
          <IsbnMark className="size-8 shrink-0" />
          <span className="flex flex-col leading-tight">
            <span className="text-[0.9375rem] font-semibold tracking-[-0.01em]">
              LPTI-ISBN
            </span>
            <span className="text-xs text-muted-foreground">
              Layanan penerbitan ISBN
            </span>
          </span>
        </Link>

        <SiteNav links={nav} className="hidden lg:block" />

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="hidden h-9 px-3 sm:inline-flex"
            render={<Link href={masuk.href} />}
          >
            {masuk.label}
          </Button>
          <Button
            size="sm"
            className="hidden h-9 px-3 sm:inline-flex"
            render={<Link href={utama.href} />}
          >
            {utama.label}
          </Button>

          <div className="lg:hidden">
            <AreaMobileNav
              title="Layanan ISBN"
              description="Navigasi area Layanan ISBN"
              links={nav}
              secondaryAction={masuk}
              primaryAction={utama}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
