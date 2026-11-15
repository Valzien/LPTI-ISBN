import Link from "next/link";

import { PressMark } from "@/components/press-mark";
import { getCurrentUser } from "@/lib/session";

const NAVIGASI = [
  { href: "/toko", label: "Beranda" },
  { href: "/toko/katalog", label: "Katalog buku" },
  { href: "/toko/lacak", label: "Lacak pesanan" },
  { href: "/toko/keranjang", label: "Keranjang" },
];

/** Footer Toko Unpam Press — fokus katalog, pembelian, dan pengiriman. */
export async function StoreFooter() {
  const user = await getCurrentUser();
  const isAdmin = user?.role === "admin" || user?.role === "super_admin";

  const BANTUAN = [
    isAdmin
      ? { href: "/admin/toko", label: "Studio toko" }
      : user
        ? { href: "/toko/akun/pesanan", label: "Pesanan saya" }
        : {
            href: "/masuk?redirect=/toko/akun/pesanan",
            label: "Masuk ke akun",
          },
    { href: "/toko/lacak", label: "Lacak tanpa akun" },
  ];

  return (
    <footer className="border-t border-border bg-sheet">
      <div className="mx-auto w-full max-w-7xl px-4 py-12">
        <div className="grid gap-10 md:grid-cols-[1.5fr_0.75fr_0.75fr]">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <PressMark className="size-9 shrink-0" />
              <div>
                <p className="text-base leading-tight font-semibold">
                  Unpam Press
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Toko buku kampus
                </p>
              </div>
            </div>
            <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
              Buku terbitan Unpam Press langsung dari penerbitnya. Checkout
              bisa sebagai tamu, pembayaran lewat transfer manual, dan status
              pesanan dapat dilacak dengan nomor pesanan.
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold">Toko</p>
            <ul className="mt-3 space-y-1">
              {NAVIGASI.map((item) => (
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
            <p className="text-sm font-semibold">Bantuan</p>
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

        <div className="mt-10 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            © 2026 Unpam Press. Harga dan stok mengikuti data toko.
          </p>
          <Link
            href="/isbn"
            className="inline-flex min-h-9 items-center text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Layanan ISBN ↗
          </Link>
        </div>
      </div>
    </footer>
  );
}
