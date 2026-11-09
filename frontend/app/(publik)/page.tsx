import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  FileUp,
  PackageCheck,
  ShoppingBag,
  Stamp,
  Truck,
  Wallet,
} from "lucide-react";
import Link from "next/link";

import { ProductCard } from "@/components/store/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { fetchStoreProducts } from "@/lib/store";
import type { StoreProduct } from "@/lib/types";

export const metadata = {
  title: "LPTI-ISBN × Unpam Press",
  description:
    "Ajukan ISBN buku dan belanja buku terbitan Unpam Press langsung dari satu tempat.",
};

const LANGKAH_ISBN = [
  {
    judul: "Daftar & isi data",
    isi: "Buat akun pemohon, lengkapi data buku, dan unggah dokumen persyaratan.",
    icon: FileUp,
  },
  {
    judul: "Verifikasi admin",
    isi: "Tim memeriksa kelengkapan. Bila perlu revisi, lo dapat catatannya.",
    icon: ClipboardList,
  },
  {
    judul: "ISBN dicatat",
    isi: "Nomor ISBN sah dicatat admin beserta riwayat status pengajuan.",
    icon: Stamp,
  },
];

const PILLAR_TOKO = [
  "Katalog buku resmi Unpam Press",
  "Checkout tamu tanpa wajib daftar",
  "Transfer manual diverifikasi admin",
  "Ongkir flat per zona + resi manual",
];

/** Mengambil produk unggulan; fallback ke produk terbaru bila kosong. */
async function produkBeranda(): Promise<StoreProduct[]> {
  try {
    const unggulan = await fetchStoreProducts({
      featured: true,
      per_page: 4,
    });

    if (unggulan.data.length > 0) {
      return unggulan.data;
    }

    const terbaru = await fetchStoreProducts({ per_page: 4 });

    return terbaru.data;
  } catch {
    // Backend belum berjalan — beranda tetap tampil tanpa katalog.
    return [];
  }
}

export default async function BerandaPage() {
  const produk = await produkBeranda();

  return (
    <>
      <section className="border-b bg-muted/20">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-16 sm:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div className="space-y-6">
            <Badge variant="outline" className="gap-1.5">
              <BookOpen className="size-3.5" />
              LPTI-ISBN × Unpam Press
            </Badge>
            <h1 className="font-heading text-3xl font-semibold tracking-tight text-balance sm:text-5xl">
              Terbitkan ISBN, lalu jual bukunya di satu tempat.
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-lg">
              Urus pendaftaran ISBN secara tertib dan belanja buku terbitan
              Unpam Press langsung dari katalog resmi. Satu akun untuk dua
              kebutuhan.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" render={<Link href="/toko" />}>
                <ShoppingBag />
                Belanja Buku
              </Button>
              <Button
                variant="outline"
                size="lg"
                render={<Link href="/ajukan-isbn" />}
              >
                Ajukan ISBN
                <ArrowRight />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Toko memakai pembayaran transfer manual yang diverifikasi admin.
              Nomor ISBN hanya dicatat setelah ditetapkan secara sah.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <Card className="gap-3">
              <CardHeader>
                <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Stamp className="size-5" />
                </span>
                <CardTitle className="text-base">Pendaftaran ISBN</CardTitle>
                <CardDescription>
                  Ajukan, unggah dokumen, dan pantau verifikasi.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  variant="ghost"
                  size="sm"
                  className="-ml-2"
                  render={<Link href="/ajukan-isbn" />}
                >
                  Lihat alur pengajuan
                  <ArrowRight />
                </Button>
              </CardContent>
            </Card>

            <Card className="gap-3">
              <CardHeader>
                <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <ShoppingBag className="size-5" />
                </span>
                <CardTitle className="text-base">Toko Buku</CardTitle>
                <CardDescription>
                  Beli buku Unpam Press, tamu juga bisa checkout.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  variant="ghost"
                  size="sm"
                  className="-ml-2"
                  render={<Link href="/toko" />}
                >
                  Buka katalog
                  <ArrowRight />
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section id="toko">
        <div className="mx-auto w-full max-w-6xl px-4 py-16">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-medium tracking-wide text-primary uppercase">
                Katalog Unpam Press
              </p>
              <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
                Buku pilihan dari penerbit kampus
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Harga, stok, dan cover diperbarui langsung oleh admin toko.
              </p>
            </div>
            <Button variant="outline" render={<Link href="/toko" />}>
              Lihat semua buku
              <ArrowRight />
            </Button>
          </div>

          {produk.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {produk.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-8 text-center text-sm text-muted-foreground">
                Katalog belum tersedia. Jalankan backend lokal dan seeder toko
                untuk melihat contoh produk.
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      <section className="border-y bg-muted/20">
        <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-16 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <Badge variant="secondary" className="w-fit">
                 Pilar 1 — ISBN
              </Badge>
              <CardTitle className="pt-2 text-xl">Pendaftaran ISBN</CardTitle>
              <CardDescription>
                Proses yang terlacak dari pengajuan sampai nomor dicatat.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {LANGKAH_ISBN.map((langkah, index) => (
                <div key={langkah.judul} className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium">{langkah.judul}</p>
                    <p className="text-sm text-muted-foreground">
                      {langkah.isi}
                    </p>
                  </div>
                </div>
              ))}
              <div className="flex flex-wrap gap-2 pt-2">
                <Button render={<Link href="/register" />}>Daftar</Button>
                <Button
                  variant="outline"
                  render={<Link href="/ajukan-isbn" />}
                >
                  Detail alur & persyaratan
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Badge variant="secondary" className="w-fit">
                Pilar 2 — Toko
              </Badge>
              <CardTitle className="pt-2 text-xl">Toko Buku</CardTitle>
              <CardDescription>
                Belanja tanpa ribet, status pesanan bisa dilacak.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {PILLAR_TOKO.map((item) => (
                <div key={item} className="flex items-start gap-2 text-sm">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>{item}</span>
                </div>
              ))}
              <div className="grid gap-2 pt-2 sm:grid-cols-3">
                <div className="rounded-lg border bg-card p-3">
                  <Wallet className="mb-1.5 size-4 text-primary" />
                  <p className="text-xs font-medium">Transfer manual</p>
                  <p className="text-xs text-muted-foreground">
                    Verifikasi admin
                  </p>
                </div>
                <div className="rounded-lg border bg-card p-3">
                  <Truck className="mb-1.5 size-4 text-primary" />
                  <p className="text-xs font-medium">Ongkir flat</p>
                  <p className="text-xs text-muted-foreground">Per zona</p>
                </div>
                <div className="rounded-lg border bg-card p-3">
                  <PackageCheck className="mb-1.5 size-4 text-primary" />
                  <p className="text-xs font-medium">Resi manual</p>
                  <p className="text-xs text-muted-foreground">
                    Dilacak pembeli
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                <Button render={<Link href="/toko" />}>Belanja Sekarang</Button>
                <Button
                  variant="outline"
                  render={<Link href="/lacak" />}
                >
                  Lacak Pesanan
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section>
        <div className="mx-auto w-full max-w-6xl px-4 py-16">
          <Card className="items-center gap-4 bg-primary text-primary-foreground sm:flex-row sm:justify-between sm:gap-8 sm:px-8">
            <CardHeader className="sm:gap-1">
              <CardTitle className="text-xl text-primary-foreground">
                Dua kebutuhan, satu tempat.
              </CardTitle>
              <CardDescription className="text-primary-foreground/80">
                Mulai dari mengajukan ISBN atau cari buku untuk dibaca hari ini.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex shrink-0 flex-wrap gap-3">
              <Button variant="secondary" render={<Link href="/toko" />}>
                <ShoppingBag />
                Toko Buku
              </Button>
              <Button
                variant="outline"
                className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                render={<Link href="/ajukan-isbn" />}
              >
                Ajukan ISBN
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  );
}
