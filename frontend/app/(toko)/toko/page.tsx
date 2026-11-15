import {
  ArrowRight,
  CheckCircle2,
  PackageCheck,
  ShoppingBag,
  Truck,
  Wallet,
} from "lucide-react";
import Link from "next/link";

import { EditionCover } from "@/components/store/edition-cover";
import { ProductCard } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/lib/format";
import { fetchStoreCategories, fetchStoreProducts } from "@/lib/store";
import type { StoreCategory, StoreProduct } from "@/lib/types";

export const metadata = {
  title: "Toko Unpam Press",
  description:
    "Buku terbitan Unpam Press langsung dari penerbitnya. Checkout tanpa akun, transfer manual, dan lacak pesanan.",
};

const CARA_BELANJA = [
  {
    judul: "Checkout tanpa akun",
    isi: "Pilih buku dan isi data pengiriman. Registrasi tidak wajib.",
    icon: ShoppingBag,
  },
  {
    judul: "Transfer manual",
    isi: "Bayar ke rekening Unpam Press, unggah bukti, lalu admin memverifikasi.",
    icon: Wallet,
  },
  {
    judul: "Lacak pesanan",
    isi: "Simpan nomor pesanan untuk melihat status dan nomor resi.",
    icon: PackageCheck,
  },
];

async function ambilData(): Promise<{
  unggulan: StoreProduct | null;
  terbaru: StoreProduct[];
  kategori: StoreCategory[];
  gagal: boolean;
}> {
  const [unggulan, terbaru, kategori] = await Promise.all([
    fetchStoreProducts({ featured: true, per_page: 1 }).catch(() => null),
    fetchStoreProducts({ per_page: 8 }).catch(() => null),
    fetchStoreCategories().catch((): StoreCategory[] => []),
  ]);

  const daftar = terbaru?.data ?? [];

  return {
    unggulan: unggulan?.data[0] ?? daftar[0] ?? null,
    terbaru: daftar,
    kategori,
    gagal: terbaru === null,
  };
}

export default async function TokoPage() {
  const { unggulan, terbaru, kategori, gagal } = await ambilData();

  return (
    <>
      <section className="border-b border-border bg-sheet">
        <div className="rise-in mx-auto w-full max-w-7xl px-4 py-12 sm:py-14 lg:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
            <div>
              <p className="text-sm font-medium text-press-blue">
                Penerbit kampus
              </p>
              <h1 className="mt-3 max-w-[20ch] text-4xl leading-[1.05] font-semibold tracking-[-0.03em] sm:text-5xl">
                Buku terbitan Unpam Press, langsung dari penerbitnya.
              </h1>
              <p className="mt-5 max-w-[52ch] text-base leading-relaxed text-muted-foreground">
                Jelajahi katalog buku kampus, checkout sebagai tamu, lalu bayar
                lewat transfer manual. Status pesanan bisa dilacak dengan nomor
                pesanan.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Button size="cta" render={<Link href="/toko/katalog" />}>
                  Lihat katalog
                  <ArrowRight />
                </Button>
                <Button
                  size="cta"
                  variant="outline"
                  render={<Link href="/toko/lacak" />}
                >
                  Lacak pesanan
                </Button>
              </div>

              <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                {[
                  "Tanpa registrasi",
                  "Transfer manual",
                  "Resi dari admin",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <CheckCircle2 className="size-4 text-press-blue" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {unggulan ? (
              <div className="rounded-lg border border-border bg-paper p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold">Buku unggulan</p>
                  <span className="rounded border border-border bg-sheet px-2 py-0.5 text-xs font-medium text-muted-foreground">
                    Pilihan penerbit
                  </span>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-[9.5rem_1fr] sm:items-start">
                  <Link
                    href={`/toko/buku/${unggulan.slug}`}
                    className="block overflow-hidden rounded-md border border-border bg-muted shadow-[0_1px_2px_color-mix(in_oklab,var(--ink)_4%,transparent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
                  >
                    <div className="aspect-[3/4] w-full">
                      <EditionCover product={unggulan} />
                    </div>
                  </Link>

                  <div className="min-w-0">
                    <p className="text-xs font-medium text-muted-foreground">
                      {unggulan.category?.name ?? "Umum"}
                    </p>
                    <h2 className="mt-1 line-clamp-3 text-lg leading-snug font-semibold">
                      {unggulan.title}
                    </h2>
                    <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
                      {unggulan.author}
                    </p>
                    <p className="mt-3 text-xl font-semibold tabular-nums">
                      {formatRupiah(unggulan.price)}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {unggulan.stock > 0
                        ? `Stok ${unggulan.stock}`
                        : "Stok habis"}
                    </p>
                    <Button
                      size="sm"
                      className="mt-4 h-9 px-3"
                      render={<Link href={`/toko/buku/${unggulan.slug}`} />}
                    >
                      Lihat buku
                      <ArrowRight />
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-border bg-paper p-6">
                <p className="text-base font-semibold">
                  {gagal
                    ? "Katalog belum bisa dimuat."
                    : "Belum ada buku unggulan."}
                </p>
                <p className="mt-1.5 max-w-[42ch] text-sm leading-relaxed text-muted-foreground">
                  {gagal
                    ? "Coba muat ulang halaman sebentar lagi."
                    : "Buka katalog untuk melihat semua buku yang tersedia."}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  render={<Link href="/toko/katalog" />}
                >
                  Buka katalog
                  <ArrowRight />
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="border-b border-border" id="kategori">
        <div className="mx-auto w-full max-w-7xl px-4 py-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm font-medium text-muted-foreground">
              Kategori
            </span>
            <Link
              href="/toko/katalog"
              className="inline-flex min-h-9 items-center rounded-md border border-border bg-card px-3 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
            >
              Semua
            </Link>
            {kategori.map((item) => (
              <Link
                key={item.id}
                href={`/toko/katalog?category=${encodeURIComponent(item.slug)}`}
                className="inline-flex min-h-9 items-center rounded-md border border-transparent px-3 text-sm font-medium text-muted-foreground transition-colors hover:border-border hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
              >
                {item.name}
                {item.products_count !== undefined ? (
                  <span className="ml-1.5 text-xs tabular-nums opacity-70">
                    {item.products_count}
                  </span>
                ) : null}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-border">
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl leading-tight font-semibold sm:text-3xl">
                Buku terbaru
              </h2>
              <p className="mt-1.5 max-w-[52ch] text-sm leading-relaxed text-muted-foreground">
                Pilih buku, masukkan keranjang, lalu checkout sebagai tamu.
              </p>
            </div>
            <Link
              href="/toko/katalog"
              className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-press-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
            >
              Lihat semua buku
              <ArrowRight className="size-4" />
            </Link>
          </div>

          {terbaru.length > 0 ? (
            <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {terbaru.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-lg border border-dashed border-border bg-card p-6">
              <p className="text-base font-semibold">
                {gagal
                  ? "Katalog sedang tidak tersedia."
                  : "Belum ada buku yang tampil."}
              </p>
              <p className="mt-1.5 max-w-[48ch] text-sm leading-relaxed text-muted-foreground">
                {gagal
                  ? "Coba muat ulang halaman. Kamu tetap bisa melacak pesanan lewat menu di atas."
                  : "Admin toko belum menambahkan buku. Coba lagi nanti."}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                render={<Link href="/toko/lacak" />}
              >
                Lacak pesanan
                <ArrowRight />
              </Button>
            </div>
          )}
        </div>
      </section>

      <section id="cara-belanja" className="scroll-mt-24">
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:py-14">
          <div className="max-w-3xl">
            <h2 className="text-2xl leading-tight font-semibold sm:text-3xl">
              Cara belanja
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Tiga hal yang perlu kamu tahu sebelum memesan.
            </p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {CARA_BELANJA.map((pilar) => {
              const Icon = pilar.icon;

              return (
                <div
                  key={pilar.judul}
                  className="rounded-lg border border-border bg-card p-5"
                >
                  <Icon className="size-5 text-press-blue" />
                  <p className="mt-3 text-sm font-semibold">{pilar.judul}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {pilar.isi}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <Truck className="size-4 text-press-blue" />
            Dikirim dari Tangerang Selatan. Ongkir dihitung saat checkout
            sesuai zona.
          </div>
        </div>
      </section>
    </>
  );
}
