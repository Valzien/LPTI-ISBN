"use client";

import { Bell, BookOpen, LogOut, Menu, Store } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import {
  ADMIN_ISBN_NAV_ITEMS,
  ADMIN_STORE_NAV_ITEMS,
  type NavItem,
} from "@/components/dashboard/nav-links";
import { PressMark } from "@/components/press-mark";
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
  name: string;
  description: string;
  href: string;
  items: NavItem[];
  icon: typeof BookOpen;
}

const WORKSPACES: Workspace[] = [
  {
    id: "isbn",
    name: "Layanan ISBN",
    description: "Pendaftaran dan verifikasi ISBN.",
    href: "/admin",
    items: ADMIN_ISBN_NAV_ITEMS,
    icon: BookOpen,
  },
  {
    id: "store",
    name: "Toko Unpam Press",
    description: "Produk, pesanan, dan penjualan.",
    href: "/admin/toko",
    items: ADMIN_STORE_NAV_ITEMS,
    icon: Store,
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
      className="flex items-center gap-2.5 rounded-md text-sm font-semibold"
    >
      <PressMark className="size-7 shrink-0" />
      <span className="flex flex-col leading-tight">
        <span className="text-sm font-semibold tracking-[-0.01em]">
          LPTI-ISBN
        </span>
        <span className="text-[0.6875rem] font-normal text-muted-foreground">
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
    <nav
      aria-label={workspace.name}
      className="flex-1 overflow-y-auto px-3 py-4"
    >
      <p className="px-3 pb-2 text-xs font-medium text-muted-foreground">
        {workspace.name}
      </p>
      <ul className="space-y-0.5">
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
                  "flex min-h-9 items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
                  active
                    ? "bg-accent font-medium text-accent-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="size-4 shrink-0" />
                <span className="min-w-0 truncate">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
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
      <p className="px-3 pb-2 text-xs font-medium text-muted-foreground">
        Pindah area
      </p>
      <ul className="space-y-0.5">
        {WORKSPACES.map((workspace) => {
          const active = workspace.id === current.id;
          const Icon = workspace.icon;

          return (
            <li key={workspace.id}>
              <Link
                href={workspace.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
                  active
                    ? "bg-muted font-medium text-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="size-4 shrink-0" />
                <span className="min-w-0 truncate">{workspace.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function UserBlock({ user }: { user: User }) {
  return (
    <div className="border-t border-border p-4">
      <Link
        href="/admin/profil"
        className="-mx-2 flex items-center gap-2.5 rounded-md px-2 py-1.5 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Avatar className="size-8">
          <AvatarFallback className="text-xs">
            {inisialNama(user.name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{user.name}</p>
          <p className="truncate text-xs leading-relaxed text-muted-foreground">
            {user.role_label}
          </p>
        </div>
      </Link>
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
        className="w-[18rem] gap-0 border-r border-border bg-sheet p-0 sm:max-w-none"
      >
        <SheetHeader className="border-b border-border px-4 py-3">
          <SheetTitle className="sr-only">Navigasi admin</SheetTitle>
          <SheetDescription className="sr-only">
            Menu {workspace.name} dan area lainnya.
          </SheetDescription>
          <Lockup />
        </SheetHeader>
        <div className="flex min-h-0 flex-1 flex-col">
          <WorkspaceNav
            workspace={workspace}
            pathname={pathname}
            onNavigate={tutup}
          />
          <WorkspaceSwitch pathname={pathname} onNavigate={tutup} />
          <UserBlock user={user} />
        </div>
      </SheetContent>
    </Sheet>
  );
}

/**
 * Kerangka area admin dengan dua area terpisah:
 * Layanan ISBN dan Toko Unpam Press.
 * Navigasi mengikuti pathname; perpindahan area lewat tautan eksplisit.
 */
export function AdminShell({ user, unread, children }: AdminShellProps) {
  const pathname = usePathname() || "/admin";
  const workspace = workspaceAktif(pathname);
  const halaman = labelHalaman(workspace, pathname);

  return (
    <div className="min-h-screen bg-paper">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[17rem] flex-col border-r border-border bg-sheet lg:flex">
        <div className="flex h-14 items-center border-b border-border px-4">
          <Lockup />
        </div>
        <WorkspaceNav workspace={workspace} pathname={pathname} />
        <WorkspaceSwitch pathname={pathname} />
        <UserBlock user={user} />
      </aside>

      <div className="flex min-h-screen flex-col lg:pl-[17rem]">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-border bg-sheet/95 px-4 backdrop-blur md:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <AdminMobileNav
              workspace={workspace}
              pathname={pathname}
              user={user}
            />
            <div className="lg:hidden">
              <Lockup />
            </div>
            <nav
              aria-label="Lokasi halaman"
              className="hidden min-w-0 items-center gap-1.5 text-sm lg:flex"
            >
              <Link
                href={workspace.href}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {workspace.name}
              </Link>
              <span aria-hidden className="text-border">
                /
              </span>
              <span className="truncate font-medium text-foreground">
                {halaman}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="hidden h-8 px-3 sm:inline-flex"
              render={<Link href="/toko" />}
            >
              Lihat toko
            </Button>
            <Link
              href="/admin/notifikasi"
              aria-label={
                unread > 0
                  ? `Notifikasi — ${unread} belum dibaca`
                  : "Notifikasi"
              }
              className="relative inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Bell className="size-4" />
              {unread > 0 ? (
                <span className="absolute -top-0.5 -right-0.5 flex min-w-4 items-center justify-center rounded-full bg-press-blue px-1 text-[0.625rem] leading-4 font-semibold text-white">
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
            <Avatar className="size-8">
              <AvatarFallback className="text-xs">
                {inisialNama(user.name)}
              </AvatarFallback>
            </Avatar>
            <form action={logoutAction} className="lg:hidden">
              <Button
                type="submit"
                variant="ghost"
                size="icon"
                aria-label="Keluar dari akun"
                className="size-9"
              >
                <LogOut />
              </Button>
            </form>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 md:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
