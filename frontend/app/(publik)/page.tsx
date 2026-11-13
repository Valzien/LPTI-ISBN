import {
  ArrowRight,
  CheckCircle2,
  FileText,
  PackageCheck,
  ShoppingBag,
  Truck,
  Wallet,
} from "lucide-react";
import Link from "next/link";

import { ProductCard } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import { fetchStoreProducts } from "@/lib/store";
import type { StoreProduct } from "@/lib/types";

export const metadata = {
  title: "LPTI-ISBN × Unpam Press",
  description:
    "Ajukan ISBN dan beli buku terbitan Unpam Press langsung dari penerbit. Checkout tamu, transfer manual, dan lacak pesanan.",
};

const LANGKAH_ISBN = [
  {
    judul: "Ajukan dan unggah dokumen",
    isi: "Buat akun pemohon, isi data buku, lalu unggah dokumen persyaratan.",
  },
  {
    judul: "Verifikasi admin",
    isi: "Tim memeriksa kelengkapan dan memberi catatan bila perlu revisi.",
  },
  {
    judul: "ISBN dicatat, buku terbit",
    isi: "Nomor dicatat setelah ditetapkan pihak berwenang, lalu masuk katalog.",
  },
];

const LAYANAN_TOKO = [
  {
    judul: "Transfer manual",
    isi: "Bayar ke rekening Unpam Press, unggah bukti, lalu admin memverifikasi.",
    icon: Wallet,
  },
  {
    judul: "Ongkir per zona",
    isi: "Tarif jelas per zona dan dihitung ulang di server saat checkout.",
    icon: Truck,
  },
  {
    judul: "Resi dari admin",
    isi: "Nomor resi dicatat setelah buku diserahkan ke kurir.",
    icon: PackageCheck,
  },
];

async function ambilProduk(): Promise<{
  products: StoreProduct[];
  gagal: boolean;
}> {
  try {
    const unggulan = await fetchStoreProducts({
      featured: true,
      per_page: 4,
    });

    if (unggulan.data.length > 0) {
      return { products: unggulan.data, gagal: false };
    }

    const terbaru = await fetchStoreProducts({ per_page: 4 });

    return { products: terbaru.data, gagal: false };
  } catch {
    return { products: [], gagal: true };
  }
}

export default async function BerandaPage() {
  const { products, gagal } = await ambilProduk();

  return (
    <>
      <section className="border-b border-border bg-sheet">
        <div className="rise-in mx-auto w-full max-w-7xl px-4 py-14 sm:py-16 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
            <div>
              <p className="text-sm font-medium text-press-blue">
                Penerbitan &amp; toko buku kampus
              </p>
              <h1 className="mt-3 max-w-[18ch] text-4xl leading-[1.05] font-semibold tracking-[-0.03em] sm:text-5xl">
                Urus ISBN dan beli buku kampus di satu tempat.
              </h1>
              <p className="mt-5 max-w-[52ch] text-base leading-relaxed text-muted-foreground">
                Ajukan ISBN untuk naskahmu, atau beli buku terbitan Unpam Press
                langsung dari penerbitnya. Checkout tamu, transfer manual, dan
                status pesanan yang bisa dilacak.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Button size="cta" render={<Link href="/toko" />}>
                  <ShoppingBag />
                  Belanja buku
                </Button>
                <Button
                  size="cta"
                  variant="outline"
                  render={<Link href="/ajukan-isbn" />}
                >
                  Ajukan ISBN
                  <ArrowRight />
                </Button>
              </div>

              <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                {[
                  "Checkout tanpa akun",
                  "Transfer manual",
                  "Lacak pesanan",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <CheckCircle2 className="size-4 text-press-blue" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-border bg-paper p-5 sm:p-6">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <FileText className="size-4 text-press-blue" />
                Alur pengajuan ISBN
              </div>
              <ol className="mt-4 space-y-4">
                {LANGKAH_ISBN.map((langkah, index) => (
                  <li key={langkah.judul} className="flex gap-3">
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
                      {index + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium">
                        {langkah.judul}
                      </span>
                      <span className="mt-0.5 block text-sm leading-relaxed text-muted-foreground">
                        {langkah.isi}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
              <Link
                href="/ajukan-isbn"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-press-blue underline-offset-4 hover:underline"
              >
                Lihat panduan pengajuan
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-border">
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl leading-tight font-semibold sm:text-3xl">
                Buku terbaru dari Unpam Press
              </h2>
              <p className="mt-1.5 max-w-[52ch] text-sm leading-relaxed text-muted-foreground">
                Pilih buku, masukkan keranjang, lalu checkout sebagai tamu atau
                lewat akunmu.
              </p>
            </div>
            <Link
              href="/toko"
              className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-foreground transition-colors hover:text-press-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
            >
              Lihat semua buku
              <ArrowRight className="size-4" />
            </Link>
          </div>

          {products.length > 0 ? (
            <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
              {products.map((product) => (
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
                  ? "Coba muat ulang halaman. Kamu tetap bisa mengajukan ISBN lewat menu di atas."
                  : "Admin toko belum menambahkan buku. Coba lagi nanti atau buka katalog lengkap."}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                render={<Link href="/toko" />}
              >
                Buka katalog
                <ArrowRight />
              </Button>
            </div>
          )}
        </div>
      </section>

      <section className="border-b border-border bg-sheet">
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:py-14">
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="flex flex-col rounded-lg border border-border bg-card p-6">
              <p className="text-sm font-medium text-press-blue">
                Untuk penulis dan dosen
              </p>
              <h2 className="mt-2 text-2xl leading-tight font-semibold">
                Layanan pengajuan ISBN
              </h2>
              <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-muted-foreground">
                Kelola pengajuan dari data buku sampai nomor dicatat. Pantau
                status dan catatan verifikasi kapan saja.
              </p>
              <ul className="mt-5 space-y-2.5">
                {[
                  "Satu akun untuk pengajuan dan riwayat pesanan",
                  "Dokumen tersimpan privat, hanya diakses admin",
                  "Status dan catatan revisi terlihat jelas",
                ].map((item) => (
                  <li key={item} className="flex gap-2 text-sm">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-press-blue" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-6">
                <Button render={<Link href="/ajukan-isbn" />}>
                  Mulai pengajuan
                  <ArrowRight />
                </Button>
              </div>
            </div>

            <div className="flex flex-col rounded-lg border border-border bg-card p-6">
              <p className="text-sm font-medium text-press-blue">
                Untuk pembaca
              </p>
              <h2 className="mt-2 text-2xl leading-tight font-semibold">
                Toko buku Unpam Press
              </h2>
              <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-muted-foreground">
                Beli buku terbitan kampus tanpa membuat akun. Pembayaran dan
                pengiriman dibuat jelas sejak awal.
              </p>
              <ul className="mt-5 space-y-2.5">
                {[
                  "Checkout tamu, tanpa registrasi",
                  "Transfer manual dengan verifikasi admin",
                  "Nomor pesanan bisa dilacak",
                ].map((item) => (
                  <li key={item} className="flex gap-2 text-sm">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-press-blue" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-6">
                <Button variant="outline" render={<Link href="/toko" />}>
                  Buka toko
                  <ArrowRight />
                </Button>
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {LAYANAN_TOKO.map((pilar) => {
              const Icon = pilar.icon;

              return (
                <div
                  key={pilar.judul}
                  className="rounded-lg border border-border bg-paper p-5"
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
        </div>
      </section>

      <section>
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold">
              Nomor ISBN hanya dicatat setelah ditetapkan secara sah.
            </h2>
            <p className="mt-1.5 max-w-[64ch] text-sm leading-relaxed text-muted-foreground">
              LPTI-ISBN bukan portal resmi Perpustakaan Nasional Republik
              Indonesia (Perpusnas) dan tidak menerbitkan nomor ISBN secara
              otomatis.
            </p>
          </div>
          <Button
            variant="outline"
            className="shrink-0"
            render={<Link href="/lacak" />}
          >
            Lacak pesanan
            <ArrowRight />
          </Button>
        </div>
      </section>
    </>
  );
}
