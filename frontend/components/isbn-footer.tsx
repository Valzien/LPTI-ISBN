import Link from "next/link";

import { IsbnMark } from "@/components/isbn-mark";
import { getCurrentUser } from "@/lib/session";

const NAVIGASI = [
  { href: "/isbn", label: "Beranda" },
  { href: "/isbn/panduan", label: "Alur & persyaratan" },
  { href: "/isbn/dashboard", label: "Status pengajuan" },
];

/** Footer area Layanan ISBN + disclaimer wajib. */
export async function IsbnFooter() {
  const user = await getCurrentUser();
  const isAdmin = user?.role === "admin" || user?.role === "super_admin";

  const navigasi = isAdmin
    ? [
        { href: "/isbn", label: "Beranda" },
        { href: "/isbn/panduan", label: "Alur & persyaratan" },
        { href: "/admin/pengajuan", label: "Pemantauan pengajuan" },
      ]
    : NAVIGASI;

  const AKUN = isAdmin
    ? [
        { href: "/admin", label: "Meja ISBN" },
        { href: "/admin/profil", label: "Profil saya" },
      ]
    : user
      ? [
          { href: "/isbn/dashboard", label: "Dashboard pemohon" },
          { href: "/isbn/profil", label: "Profil saya" },
        ]
      : [
          { href: "/masuk?redirect=/isbn/dashboard", label: "Masuk" },
          { href: "/daftar", label: "Buat akun pemohon" },
        ];

  return (
    <footer className="border-t border-border bg-sheet">
      <div className="mx-auto w-full max-w-6xl px-4 py-12">
        <div className="grid gap-10 md:grid-cols-[1.5fr_0.75fr_0.75fr]">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <IsbnMark className="size-9 shrink-0" />
              <div>
                <p className="text-base leading-tight font-semibold">
                  LPTI-ISBN
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Layanan penerbitan ISBN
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
              yang berwenang. Dokumen yang diunggah disimpan privat dan hanya
              ditinjau admin.
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold">Layanan ISBN</p>
            <ul className="mt-3 space-y-1">
              {navigasi.map((item) => (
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
            <p className="text-sm font-semibold">Akun</p>
            <ul className="mt-3 space-y-1">
              {AKUN.map((item) => (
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

        <div className="mt-10 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            © 2026 LPTI-ISBN. Data pemohon dan dokumen hanya diakses admin.
          </p>
          <Link
            href="/toko"
            className="inline-flex min-h-9 items-center text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Toko Unpam Press ↗
          </Link>
        </div>
      </div>
    </footer>
  );
}
