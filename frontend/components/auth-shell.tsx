import Link from "next/link";

import { PressMark } from "@/components/press-mark";

/**
 * Kerangka halaman akun netral: tanpa header/nav area.
 * Dipakai hanya untuk masuk dan daftar agar pengguna tidak melihat menu
 * ISBN atau toko yang bercampur.
 */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="border-b border-border bg-sheet">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-4 px-4">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sheet"
            aria-label="Kembali ke gerbang LPTI-ISBN × Unpam Press"
          >
            <PressMark className="size-8 shrink-0" />
            <span className="flex flex-col leading-tight">
              <span className="text-[0.9375rem] font-semibold tracking-[-0.01em]">
                LPTI-ISBN × Unpam Press
              </span>
              <span className="text-xs text-muted-foreground">Akun</span>
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-10 items-center rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            Kembali ke gerbang
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-start justify-center px-4 py-12 sm:py-16">
        {children}
      </main>

      <footer className="border-t border-border bg-sheet">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 LPTI-ISBN × Unpam Press.</p>
          <p>
            Akun dipakai untuk pengajuan ISBN dan riwayat pesanan toko.
          </p>
        </div>
      </footer>
    </div>
  );
}
