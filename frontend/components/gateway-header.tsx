import Link from "next/link";

import { PressMark } from "@/components/press-mark";

/**
 * Header gateway: hanya identitas penghubung dan tautan informasi.
 * Tidak ada menu ISBN atau toko di sini — dua tujuan utama ada di kartu.
 */
export function GatewayHeader() {
  return (
    <header className="border-b border-border bg-sheet">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sheet"
          aria-label="Gerbang LPTI-ISBN × Unpam Press"
        >
          <PressMark className="size-8 shrink-0" />
          <span className="flex flex-col leading-tight">
            <span className="text-[0.9375rem] font-semibold tracking-[-0.01em]">
              LPTI-ISBN × Unpam Press
            </span>
            <span className="text-xs text-muted-foreground">
              Gerbang layanan kampus
            </span>
          </span>
        </Link>

        <nav aria-label="Informasi gerbang" className="flex items-center gap-1">
          <Link
            href="#tentang"
            className="inline-flex min-h-10 items-center rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sheet"
          >
            Tentang
          </Link>
          <Link
            href="#bantuan"
            className="hidden min-h-10 items-center rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sheet sm:inline-flex"
          >
            Bantuan
          </Link>
        </nav>
      </div>
    </header>
  );
}
