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

/** Footer publik — identitas penerbit dan disclaimer wajib. */
export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-sheet">
      <div className="mx-auto w-full max-w-7xl px-4 py-12">
        <div className="grid gap-10 md:grid-cols-[1.5fr_0.75fr_0.75fr]">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <PressMark className="size-9 shrink-0" />
              <div>
                <p className="text-base leading-tight font-semibold">
                  LPTI-ISBN × Unpam Press
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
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
            <p className="text-sm font-semibold text-foreground">Jelajahi</p>
            <ul className="mt-3 space-y-1">
              {JELAJAHI.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-9 items-center text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sheet"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold text-foreground">Bantuan</p>
            <ul className="mt-3 space-y-1">
              {BANTUAN.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-9 items-center text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sheet"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-border pt-5">
          <p className="text-xs text-muted-foreground">
            © 2026 LPTI-ISBN × Unpam Press. Data pemohon dan dokumen hanya
            diakses admin.
          </p>
        </div>
      </div>
    </footer>
  );
}
