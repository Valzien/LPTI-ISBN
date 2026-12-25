import Link from "next/link";

import { IsbnMark } from "@/components/isbn-mark";

/**
 * Kerangka halaman akun netral: tanpa header/nav area.
 * Dipakai untuk masuk, daftar, dan atur ulang password.
 */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="border-b border-border bg-sheet">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-4 px-4">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sheet"
            aria-label="LPTI-ISBN, kembali ke beranda"
          >
            <IsbnMark className="size-8 shrink-0" />
            <span className="flex flex-col leading-tight">
              <span className="text-[0.9375rem] font-semibold tracking-[-0.01em]">
                LPTI-ISBN
              </span>
              <span className="text-xs text-muted-foreground">Akun</span>
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-10 items-center rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            Kembali ke beranda
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-start justify-center px-4 py-12 sm:py-16">
        {children}
      </main>

      <footer className="border-t border-border bg-sheet">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 LPTI-ISBN.</p>
          <p>
            Akun dipakai untuk pengajuan ISBN dan pemantauan statusnya.
          </p>
          <Link
            href="/privasi"
            className="underline underline-offset-4 hover:text-foreground"
          >
            Kebijakan privasi
          </Link>
        </div>
      </footer>
    </div>
  );
}
