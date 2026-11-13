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

/** Header publik: identitas produk, navigasi, akun, dan keranjang. */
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
    <header className="sticky top-0 z-40 border-b border-border bg-sheet/95 backdrop-blur supports-[backdrop-filter]:bg-sheet/80">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
          aria-label="LPTI-ISBN × Unpam Press, beranda"
        >
          <PressMark className="size-8 shrink-0" />
          <span className="flex flex-col leading-tight">
            <span className="text-[0.9375rem] font-semibold tracking-[-0.01em]">
              LPTI-ISBN
            </span>
            <span className="text-xs text-muted-foreground">Unpam Press</span>
          </span>
        </Link>

        <SiteNav links={NAV_LINKS} className="hidden lg:block" />

        <div className="flex items-center gap-2">
          <Link
            href="/keranjang"
            aria-label={`Keranjang belanja, ${cartCount} buku`}
            className="relative inline-flex min-h-10 items-center gap-2 rounded-md px-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
          >
            <span className="relative">
              <ShoppingCart className="size-5" />
              {cartCount > 0 ? (
                <span className="absolute -top-1.5 -right-2 flex min-w-4.5 items-center justify-center rounded-full bg-press-blue px-1 text-[0.625rem] leading-4 font-semibold text-white">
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
              className="hidden h-9 px-3 sm:inline-flex"
              render={<Link href={accountHref} />}
            >
              Akun
            </Button>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                className="hidden h-9 px-3 sm:inline-flex"
                render={<Link href="/login" />}
              >
                Masuk
              </Button>
              <Button
                size="sm"
                className="hidden h-9 px-3 sm:inline-flex"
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
