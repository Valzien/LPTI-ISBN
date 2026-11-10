import Link from "next/link";

import { PressMark } from "@/components/press-mark";

const JELAJAHI = [
  { href: "/toko", label: "Katalog buku" },
  { href: "/ajukan-isbn", label: "Ajukan ISBN" },
  { href: "/lacak", label: "Lacak pesanan" },
  { href: "/keranjang", label: "Keranjang" },
];

const BANTUAN = [
  { href: "/login", label: "Masuk ke akun" },
  { href: "/register", label: "Buat akun pemohon" },
  { href: "/lacak", label: "Lacak pesanan" },
  { href: "/ajukan-isbn", label: "Panduan pengajuan ISBN" },
];

/** Footer publik — kolofon penerbit dan disclaimer wajib. */
export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-paper">
      <div className="mx-auto w-full max-w-7xl px-4 py-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_0.8fr_0.8fr]">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <PressMark className="size-9 shrink-0" />
              <div>
                <p className="font-heading text-lg leading-tight font-semibold">
                  LPTI-ISBN × Unpam Press
                </p>
                <p className="mt-1 font-mono text-[0.6875rem] tracking-[0.12em] text-muted-foreground uppercase">
                  Penerbitan & toko buku kampus
                </p>
              </div>
            </div>
            <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
              Platform pengelolaan pengajuan ISBN yang dikelola secara
              independen.{" "}
              <strong className="font-semibold text-foreground">
                Bukan portal resmi Perpustakaan Nasional Republik Indonesia
                (Perpusnas).
              </strong>{" "}
              Nomor ISBN hanya dicatat setelah ditetapkan secara sah oleh pihak
              yang berwenang — sistem ini tidak menerbitkan nomor ISBN secara
              otomatis. Dokumen yang diunggah disimpan secara privat dan
              ditinjau oleh admin platform.
            </p>
          </div>

          <div>
            <p className="font-mono text-[0.6875rem] tracking-[0.12em] text-muted-foreground uppercase">
              Jelajahi
            </p>
            <ul className="mt-2">
              {JELAJAHI.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="flex min-h-11 items-center text-sm text-foreground transition-colors hover:text-press-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-mono text-[0.6875rem] tracking-[0.12em] text-muted-foreground uppercase">
              Bantuan
            </p>
            <ul className="mt-2">
              {BANTUAN.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="flex min-h-11 items-center text-sm text-foreground transition-colors hover:text-press-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 LPTI-ISBN × Unpam Press. Data pemohon dan dokumen hanya
            diakses admin.
          </p>
          <p className="font-mono tracking-[0.12em] uppercase">
            Lembar 01 · 2026
          </p>
        </div>
      </div>
    </footer>
  );
}
