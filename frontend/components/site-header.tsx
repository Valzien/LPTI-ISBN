import { ShoppingCart } from "lucide-react";
import Link from "next/link";

import { PressMark } from "@/components/press-mark";
import { PublicMobileNav } from "@/components/public-mobile-nav";
import { SiteNav } from "@/components/site-nav";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/session";
import { fetchCart } from "@/lib/store";

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/toko", label: "Toko Buku" },
  { href: "/ajukan-isbn", label: "Ajukan ISBN" },
  { href: "/lacak", label: "Lacak Pesanan" },
];

/** Header publik: lockup penerbit, navigasi aktif, akun, dan keranjang. */
export async function SiteHeader() {
  const [user, cart] = await Promise.all([
    getCurrentUser(),
    fetchCart().catch(() => null),
  ]);

  const cartCount = cart?.count ?? 0;
  const accountHref =
    user?.role === "admin" || user?.role === "super_admin"
      ? "/admin"
      : "/dashboard";

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-paper">
      <div className="border-b border-border/70">
        <div className="mx-auto flex h-8 w-full max-w-7xl items-center justify-between px-4 font-mono text-[0.6875rem] tracking-[0.12em] text-muted-foreground uppercase">
          <span>Penerbitan & toko buku kampus</span>
          <span className="hidden sm:block">Lembar 01 / 2026</span>
        </div>
      </div>

      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4">
        <Link
          href="/"
          className="group flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
          aria-label="LPTI-ISBN × Unpam Press, beranda"
        >
          <PressMark className="size-8 shrink-0 transition-transform duration-200 group-hover:rotate-3" />
          <span className="flex flex-col leading-none">
            <span className="font-heading text-base font-semibold tracking-tight">
              LPTI-ISBN
            </span>
            <span className="mt-1 font-mono text-[0.6875rem] tracking-[0.14em] text-muted-foreground uppercase">
              Unpam Press
            </span>
          </span>
        </Link>

        <SiteNav links={NAV_LINKS} className="hidden lg:block" />

        <div className="flex items-center gap-1.5">
          <Link
            href="/keranjang"
            aria-label={`Keranjang belanja, ${cartCount} buku`}
            className="relative inline-flex min-h-10 items-center gap-2 border border-transparent px-2 text-xs font-semibold tracking-[0.06em] uppercase transition-colors hover:border-border hover:bg-sheet focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
          >
            <span className="relative">
              <ShoppingCart className="size-5" />
              {cartCount > 0 ? (
                <span className="absolute -top-2 -right-2 flex size-5 items-center justify-center bg-press-red font-mono text-[0.6875rem] leading-none text-white">
                  {cartCount}
                </span>
              ) : null}
            </span>
            <span className="hidden md:inline">Keranjang</span>
          </Link>

          {user ? (
            <Button
              variant="outline"
              size="sm"
              className="hidden h-10 px-3 text-xs sm:inline-flex"
              render={<Link href={accountHref} />}
            >
              Akun
            </Button>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                className="hidden h-10 px-3 text-xs sm:inline-flex"
                render={<Link href="/login" />}
              >
                Masuk
              </Button>
              <Button
                size="sm"
                className="hidden h-10 px-3 text-xs sm:inline-flex"
                render={<Link href="/register" />}
              >
                Daftar
              </Button>
            </>
          )}

          <div className="lg:hidden">
            <PublicMobileNav
              links={NAV_LINKS}
              loggedIn={Boolean(user)}
              cartCount={cartCount}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
