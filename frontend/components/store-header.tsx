import { Search, ShoppingCart } from "lucide-react";
import Link from "next/link";

import { AreaMobileNav } from "@/components/area-mobile-nav";
import { PressMark } from "@/components/press-mark";
import { SiteNav } from "@/components/site-nav";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/session";
import { fetchCart } from "@/lib/store";

const STORE_NAV = [
  { href: "/toko", label: "Beranda", exact: true },
  { href: "/toko/katalog", label: "Katalog" },
  { href: "/toko/lacak", label: "Lacak pesanan" },
];

/** Header Toko Unpam Press — keranjang dan akun milik toko, tanpa menu ISBN. */
export async function StoreHeader() {
  const [user, cart] = await Promise.all([
    getCurrentUser(),
    fetchCart().catch(() => null),
  ]);

  const cartCount = cart?.count ?? 0;
  const isAdmin = user?.role === "admin" || user?.role === "super_admin";
  const akunHref = isAdmin
    ? "/admin/toko"
    : user
      ? "/toko/akun/pesanan"
      : "/masuk?redirect=/toko/akun/pesanan";
  const akunLabel = isAdmin ? "Studio toko" : user ? "Pesanan saya" : "Masuk";

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-sheet/95 backdrop-blur supports-[backdrop-filter]:bg-sheet/80">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4">
        <Link
          href="/toko"
          className="flex shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sheet"
          aria-label="Unpam Press, toko buku kampus"
        >
          <PressMark className="size-8 shrink-0" />
          <span className="flex flex-col leading-tight">
            <span className="text-[0.9375rem] font-semibold tracking-[-0.01em]">
              Unpam Press
            </span>
            <span className="text-xs text-muted-foreground">
              Toko buku kampus
            </span>
          </span>
        </Link>

        <SiteNav links={STORE_NAV} className="hidden lg:block" />

        <div className="flex items-center gap-1.5">
          <Link
            href="/toko/katalog"
            aria-label="Cari buku di katalog"
            className="hidden size-10 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sheet sm:inline-flex"
          >
            <Search className="size-5" />
          </Link>

          <Link
            href="/toko/keranjang"
            aria-label={`Keranjang belanja, ${cartCount} buku`}
            className="relative inline-flex min-h-10 items-center gap-2 rounded-md px-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sheet"
          >
            <span className="relative">
              <ShoppingCart className="size-5" />
              {cartCount > 0 ? (
                <span className="absolute -top-1.5 -right-2 flex min-w-4.5 items-center justify-center rounded-full bg-press-blue px-1 text-[0.625rem] leading-4 font-semibold text-white tabular-nums">
                  {cartCount}
                </span>
              ) : null}
            </span>
            <span className="hidden md:inline">Keranjang</span>
          </Link>

          <Button
            variant="outline"
            size="sm"
            className="hidden h-9 px-3 sm:inline-flex"
            render={<Link href={akunHref} />}
          >
            {akunLabel}
          </Button>

          <div className="lg:hidden">
            <AreaMobileNav
              title="Toko Unpam Press"
              description="Navigasi Toko Unpam Press"
              links={STORE_NAV}
              cartHref="/toko/keranjang"
              cartCount={cartCount}
              secondaryAction={{ href: akunHref, label: akunLabel }}
              primaryAction={{
                href: "/toko/katalog",
                label: "Lihat katalog",
              }}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
