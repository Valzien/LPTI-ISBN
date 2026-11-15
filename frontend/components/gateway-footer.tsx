import Link from "next/link";

import { PressMark } from "@/components/press-mark";

const LAYANAN = [
  { href: "/isbn", label: "Layanan ISBN" },
  { href: "/toko", label: "Toko Unpam Press" },
];

const INFORMASI = [
  { href: "#tentang", label: "Tentang gerbang" },
  { href: "#bantuan", label: "Bantuan" },
];

/** Footer gateway: penjelasan singkat dan disclaimer wajib. */
export function GatewayFooter() {
  return (
    <footer className="border-t border-border bg-sheet">
      <div className="mx-auto w-full max-w-6xl px-4 py-12">
        <div className="grid gap-10 md:grid-cols-[1.5fr_0.75fr_0.75fr]">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <PressMark className="size-9 shrink-0" />
              <div>
                <p className="text-base leading-tight font-semibold">
                  LPTI-ISBN × Unpam Press
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Gerbang layanan penerbitan dan toko buku kampus
                </p>
              </div>
            </div>
            <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
              Dua layanan mandiri di satu domain. Layanan ISBN mengurus
              pengajuan dan verifikasi nomor, sedangkan Toko Unpam Press
              menjual buku terbitan kampus.
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold">Layanan</p>
            <ul className="mt-3 space-y-1">
              {LAYANAN.map((item) => (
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
            <p className="text-sm font-semibold">Informasi</p>
            <ul className="mt-3 space-y-1">
              {INFORMASI.map((item) => (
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
          <p className="max-w-4xl text-xs leading-relaxed text-muted-foreground">
            LPTI-ISBN bukan portal resmi Perpustakaan Nasional Republik
            Indonesia (Perpusnas). Nomor ISBN hanya dicatat setelah ditetapkan
            secara sah oleh pihak yang berwenang. Dokumen pemohon disimpan
            privat dan hanya diakses admin.
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            © 2026 LPTI-ISBN × Unpam Press.
          </p>
        </div>
      </div>
    </footer>
  );
}
