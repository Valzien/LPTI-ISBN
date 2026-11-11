"use client";

import { Bell, BookMarked, LogOut, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import {
  ADMIN_ISBN_NAV_ITEMS,
  ADMIN_STORE_NAV_ITEMS,
  type NavItem,
} from "@/components/dashboard/nav-links";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { logoutAction } from "@/lib/actions";
import { cn } from "@/lib/utils";
import type { User } from "@/lib/types";

interface AdminShellProps {
  user: User;
  unread: number;
  children: React.ReactNode;
}

interface Workspace {
  id: "isbn" | "store";
  code: string;
  name: string;
  description: string;
  href: string;
  navLabel: string;
  items: NavItem[];
  solid: string;
  text: string;
  rule: string;
}

const WORKSPACES: Workspace[] = [
  {
    id: "isbn",
    code: "01",
    name: "Meja ISBN",
    description: "Pendaftaran, verifikasi, dan penerbitan ISBN.",
    href: "/admin",
    navLabel: "Alur ISBN",
    items: ADMIN_ISBN_NAV_ITEMS,
    solid: "bg-press-blue",
    text: "text-press-blue",
    rule: "border-press-blue",
  },
  {
    id: "store",
    code: "02",
    name: "Studio Toko",
    description: "Produk, pesanan, ongkir, dan penjualan Unpam Press.",
    href: "/admin/toko",
    navLabel: "Alur Toko",
    items: ADMIN_STORE_NAV_ITEMS,
    solid: "bg-press-red",
    text: "text-press-red",
    rule: "border-press-red",
  },
];

function inisialNama(nama: string): string {
  return nama
    .split(" ")
    .map((kata) => kata.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function itemAktif(pathname: string, item: NavItem): boolean {
  if (item.exact) {
    return pathname === item.href;
  }

  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function workspaceAktif(pathname: string): Workspace {
  return pathname === "/admin/toko" || pathname.startsWith("/admin/toko/")
    ? WORKSPACES[1]
    : WORKSPACES[0];
}

/** Item terpanjang yang cocok — dipakai untuk jejak lokasi di topbar. */
function labelHalaman(workspace: Workspace, pathname: string): string {
  let hasil = workspace.name;
  let panjang = 0;

  for (const item of workspace.items) {
    if (itemAktif(pathname, item) && item.href.length > panjang) {
      hasil = item.label;
      panjang = item.href.length;
    }
  }

  return hasil;
}

function Lockup() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2.5 text-sm font-semibold tracking-tight"
    >
      <span className="flex size-7 items-center justify-center border border-ink bg-ink text-paper">
        <BookMarked className="size-3.5" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-heading text-xs font-semibold tracking-[0.02em]">
          LPTI-ISBN
        </span>
        <span className="mt-1 font-mono text-[0.6875rem] tracking-[0.14em] text-muted-foreground uppercase">
          Unpam Press
        </span>
      </span>
    </Link>
  );
}

function WorkspaceNav({
  workspace,
  pathname,
  onNavigate,
}: {
  workspace: Workspace;
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <>
      <div className={cn("px-4 py-5 text-white", workspace.solid)}>
        <p className="font-mono text-[0.6875rem] tracking-[0.16em] text-white/90 uppercase">
          Workspace {workspace.code}
        </p>
        <p className="mt-2 font-heading text-xl leading-none font-semibold tracking-[-0.02em]">
          {workspace.name}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-white/90">
          {workspace.description}
        </p>
      </div>

      <nav
        aria-label={workspace.name}
        className="flex-1 overflow-y-auto px-3 py-4"
      >
        <p className="px-2 pb-2 font-mono text-[0.6875rem] tracking-[0.12em] text-muted-foreground uppercase">
          {workspace.navLabel}
        </p>
        <ul className="space-y-px">
          {workspace.items.map(({ href, label, icon: Icon, exact }) => {
            const active = itemAktif(pathname, {
              href,
              label,
              icon: Icon,
              exact,
            });

            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-9 items-center gap-2.5 border-l-2 px-2.5 py-2 text-sm transition-colors",
                    active
                      ? cn("border-current bg-sheet font-semibold", workspace.text)
                      : "border-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  <span className="min-w-0 truncate">{label}</span>
                  {active ? (
                    <span
                      aria-hidden
                      className={cn("ml-auto size-1.5 shrink-0", workspace.solid)}
                    />
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}

function WorkspaceSwitch({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  const current = workspaceAktif(pathname);

  return (
    <div className="border-t border-border p-3">
      <p className="px-2 pb-2 font-mono text-[0.6875rem] tracking-[0.12em] text-muted-foreground uppercase">
        Ganti meja
      </p>
      <div className="grid gap-px border border-border bg-border">
        {WORKSPACES.map((workspace) => {
          const active = workspace.id === current.id;

          return (
            <Link
              key={workspace.id}
              href={workspace.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center justify-between gap-2 bg-sheet px-2.5 py-2 text-sm transition-colors",
                active
                  ? "font-semibold text-foreground"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              )}
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  aria-hidden
                  className={cn("size-1.5 shrink-0", workspace.solid)}
                />
                <span className="truncate">{workspace.name}</span>
              </span>
              <span className="font-mono text-[0.6875rem] tracking-[0.1em] text-muted-foreground">
                {workspace.code}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function UserBlock({ user }: { user: User }) {
  return (
    <div className="border-t border-border p-4">
      <div className="flex items-center gap-2.5">
        <Avatar className="size-8 rounded-none border border-border">
          <AvatarFallback className="rounded-none text-xs">
            {inisialNama(user.name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{user.name}</p>
          <p className="truncate text-xs leading-relaxed text-muted-foreground">
            {user.role_label}
          </p>
        </div>
      </div>
      <form action={logoutAction} className="mt-3">
        <Button
          type="submit"
          variant="outline"
          size="sm"
          className="w-full justify-start"
        >
          <LogOut />
          Keluar
        </Button>
      </form>
    </div>
  );
}

function AdminMobileNav({
  workspace,
  pathname,
  user,
}: {
  workspace: Workspace;
  pathname: string;
  user: User;
}) {
  const [open, setOpen] = useState(false);
  const tutup = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Buka menu navigasi"
            className="lg:hidden"
          />
        }
      >
        <Menu />
      </SheetTrigger>
      <SheetContent
        side="left"
        className="w-[18rem] gap-0 border-r border-border bg-paper p-0 sm:max-w-none"
      >
        <SheetHeader className="border-b border-border px-4 py-3">
          <SheetTitle className="sr-only">Navigasi admin</SheetTitle>
          <SheetDescription className="sr-only">
            Menu {workspace.name} dan meja lainnya.
          </SheetDescription>
          <Lockup />
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col">
          <WorkspaceNav workspace={workspace} pathname={pathname} onNavigate={tutup} />
          <WorkspaceSwitch pathname={pathname} onNavigate={tutup} />
          <UserBlock user={user} />
        </div>
      </SheetContent>
    </Sheet>
  );
}

/**
 * Kerangka area admin dengan dua meja terpisah:
 * Meja ISBN (aksen biru) dan Studio Toko (aksen merah).
 * Navigasi mengikuti pathname; perpindahan meja lewat tautan eksplisit.
 */
export function AdminShell({ user, unread, children }: AdminShellProps) {
  const pathname = usePathname() || "/admin";
  const workspace = workspaceAktif(pathname);
  const halaman = labelHalaman(workspace, pathname);

  return (
    <div className="min-h-screen bg-paper">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[17rem] flex-col border-r border-border bg-paper lg:flex">
        <div className="flex h-14 items-center border-b border-border px-4">
          <Lockup />
        </div>
        <WorkspaceNav workspace={workspace} pathname={pathname} />
        <WorkspaceSwitch pathname={pathname} />
        <UserBlock user={user} />
      </aside>

      <div className="flex min-h-screen flex-col lg:pl-[17rem]">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-border bg-paper/95 px-4 backdrop-blur md:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <AdminMobileNav
              workspace={workspace}
              pathname={pathname}
              user={user}
            />
            <div className="lg:hidden">
              <Lockup />
            </div>
            <div className="hidden min-w-0 items-center gap-2 lg:flex">
              <span
                aria-hidden
                className={cn("size-1.5 shrink-0", workspace.solid)}
              />
              <span className="font-mono text-[0.6875rem] tracking-[0.12em] text-muted-foreground uppercase">
                {workspace.name}
              </span>
              <span aria-hidden className="text-muted-foreground">
                /
              </span>
              <span className="truncate text-sm font-medium">{halaman}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              href="/toko"
              className="hidden h-8 items-center border border-border px-2.5 font-mono text-[0.6875rem] tracking-[0.1em] text-muted-foreground uppercase transition-colors hover:border-foreground hover:text-foreground sm:inline-flex"
            >
              Lihat toko
            </Link>
            <Link
              href="/admin/notifikasi"
              aria-label={
                unread > 0
                  ? `Notifikasi — ${unread} belum dibaca`
                  : "Notifikasi"
              }
              className="relative inline-flex size-8 items-center justify-center text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Bell className="size-4" />
              {unread > 0 ? (
                <span className="absolute -top-0.5 -right-0.5 flex min-w-4 items-center justify-center border border-paper bg-press-red px-1 font-mono text-[0.6875rem] leading-4 font-semibold text-white">
                  {unread > 9 ? "9+" : unread}
                </span>
              ) : null}
            </Link>
            <div className="ml-1 hidden text-right sm:block">
              <p className="text-xs leading-tight font-medium">{user.name}</p>
              <p className="text-[0.6875rem] leading-tight text-muted-foreground">
                {user.role_label}
              </p>
            </div>
            <Avatar className="size-8 rounded-none border border-border">
              <AvatarFallback className="rounded-none text-xs">
                {inisialNama(user.name)}
              </AvatarFallback>
            </Avatar>
            <form action={logoutAction} className="lg:hidden">
              <Button
                type="submit"
                variant="ghost"
                size="icon"
                aria-label="Keluar dari akun"
              >
                <LogOut />
              </Button>
            </form>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1500px] flex-1 px-4 py-6 md:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
