"use client";

import { ArrowRight, LogIn, Menu } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { SiteNav, type SiteNavLink } from "@/components/site-nav";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

interface AreaMobileNavProps {
  links: SiteNavLink[];
  /** Nama area, dipakai pada judul dan label aksesibilitas. */
  title: string;
  description: string;
  /** Tombol utama area (mis. Mulai pengajuan). */
  primaryAction?: { href: string; label: string };
  /** Tombol akun (mis. Masuk atau Dashboard). */
  secondaryAction?: { href: string; label: string };
}

/** Menu seluler milik satu area — tautan dan aksi tidak dicampur antar-area. */
export function AreaMobileNav({
  links,
  title,
  description,
  primaryAction,
  secondaryAction,
}: AreaMobileNavProps) {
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
            aria-label={`Buka menu ${title}`}
          />
        }
      >
        <Menu />
      </SheetTrigger>
      <SheetContent side="right" className="bg-sheet">
        <SheetHeader>
          <SheetTitle className="font-heading text-lg">{title}</SheetTitle>
          <SheetDescription className="sr-only">{description}</SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-6 px-4">
          <SiteNav
            links={links}
            vertical
            onNavigate={tutup}
            className="w-full"
          />

          <div className="space-y-2">
            {secondaryAction ? (
              <Button
                variant="outline"
                size="cta"
                className="w-full justify-start"
                render={
                  <Link href={secondaryAction.href} onClick={tutup}>
                    <LogIn />
                    {secondaryAction.label}
                  </Link>
                }
              />
            ) : null}

            {primaryAction ? (
              <Button
                size="cta"
                className="w-full justify-start"
                render={
                  <Link href={primaryAction.href} onClick={tutup}>
                    {primaryAction.label}
                    <ArrowRight />
                  </Link>
                }
              />
            ) : null}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
