"use client";

import { Menu, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { SiteNav } from "@/components/site-nav";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

interface PublicMobileNavProps {
  links: { href: string; label: string }[];
  loggedIn: boolean;
  cartCount: number;
}

/** Menu navigasi halaman publik untuk layar kecil (Sheet dari kanan). */
export function PublicMobileNav({
  links,
  loggedIn,
  cartCount,
}: PublicMobileNavProps) {
  const [open, setOpen] = useState(false);
  const tutup = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="size-10"
            aria-label="Buka menu navigasi"
          />
        }
      >
        <Menu />
      </SheetTrigger>
      <SheetContent side="right" className="bg-sheet">
        <SheetHeader>
          <SheetTitle className="font-heading text-xl">Menu</SheetTitle>
          <SheetDescription className="sr-only">
            Navigasi halaman publik LPTI-ISBN × Unpam Press
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-6 px-4">
          <SiteNav
            links={links}
            vertical
            onNavigate={tutup}
            className="w-full"
          />

          <div className="space-y-2">
            <Button
              variant="outline"
              size="cta"
              className="w-full justify-start"
              render={
                <Link
                  href="/keranjang"
                  onClick={tutup}
                  aria-label={`Keranjang belanja, ${cartCount} buku`}
                />
              }
            >
              <ShoppingCart />
              Keranjang
              {cartCount > 0 ? (
                <span className="ml-auto font-mono text-xs">{cartCount}</span>
              ) : null}
            </Button>
            <Button
              variant="outline"
              size="cta"
              className="w-full justify-start"
              render={
                <Link
                  href={loggedIn ? "/dashboard" : "/login"}
                  onClick={tutup}
                />
              }
            >
              {loggedIn ? "Akun saya" : "Masuk"}
            </Button>
            {!loggedIn ? (
              <Button
                size="cta"
                className="w-full justify-start"
                render={<Link href="/register" onClick={tutup} />}
              >
                Daftar
              </Button>
            ) : null}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
