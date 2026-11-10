import {
  ArrowRight,
  ArrowUpRight,
  PackageCheck,
  ShoppingBag,
  Truck,
  Wallet,
} from "lucide-react";
import Link from "next/link";

import { PressMark } from "@/components/press-mark";
import { EditionCover } from "@/components/store/edition-cover";
import { EditionRow } from "@/components/store/edition-row";
import { ProductCard } from "@/components/store/product-card";
import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/lib/format";
import { fetchStoreProducts } from "@/lib/store";
import type { StoreProduct } from "@/lib/types";

export const metadata = {
  title: "LPTI-ISBN × Unpam Press",
  description:
    "Ajukan ISBN dan beli buku terbitan Unpam Press langsung dari penerbit. Checkout tamu, transfer manual, dan lacak pesanan.",
};

const LANGKAH_ISBN = [
  {
    judul: "Daftar & isi data",
    isi: "Buat akun pemohon, lengkapi data buku, unggah dokumen.",
  },
  {
    judul: "Verifikasi admin",
    isi: "Tim memeriksa kelengkapan dan memberi catatan bila perlu revisi.",
  },
  {
    judul: "Nomor dicatat",
    isi: "ISBN dicatat setelah ditetapkan secara sah oleh pihak berwenang.",
  },
  {
    judul: "Terbit & tampil",
    isi: "Buku masuk katalog Unpam Press dan bisa dibeli pembaca.",
  },
];

const ALUR = [
  {
    judul: "Naskah",
    isi: "Penulis menyiapkan naskah, data buku, dan dokumen persyaratan.",
  },
  {
    judul: "Pengajuan ISBN",
    isi: "Ajukan lewat akun pemohon. Admin menerima antrean pengajuan.",
  },
  {
    judul: "Verifikasi",
    isi: "Admin memeriksa kelengkapan dan mencatat nomor yang sudah sah.",
  },
  {
    judul: "Edisi & toko",
    isi: "Buku terbit masuk katalog, stoknya dikelola, lalu bisa dibeli.",
  },
];

const PILYAR_TOKO = [
  {
    judul: "Transfer manual",
    isi: "Bayar ke rekening Unpam Press, lalu unggah bukti. Admin memverifikasi.",
    icon: Wallet,
  },
  {
    judul: "Ongkir flat per zona",
    isi: "Tarif jelas per zona. Ongkir dihitung ulang di server saat checkout.",
    icon: Truck,
  },
  {
    judul: "Resi diisi admin",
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
  const unggulan = products[0] ?? null;
  const sisanya = products.slice(1, 4);

  return (
    <>
      <section className="relative overflow-hidden border-b border-border bg-paper">
        <div className="pointer-events-none absolute inset-0 press-grid opacity-70" />

        <div className="relative mx-auto grid w-full max-w-7xl border-x border-border lg:grid-cols-[0.94fr_1.06fr]">
          <div className="press-enter bg-press-blue px-6 py-10 text-white sm:px-10 lg:py-14">
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-[0.6875rem] tracking-[0.14em] text-white">
                Lembar 01 / 2026
              </span>
              <PressMark className="size-7 text-white/70" tone="mono" />
            </div>

            <h1 className="mt-8 max-w-[11ch] font-heading text-[clamp(2.75rem,5.1vw,5rem)] leading-[0.92] font-semibold tracking-[-0.04em] text-white">
              Dari naskah ke ISBN. Dari ISBN ke pembaca.
            </h1>

            <p className="mt-5 max-w-[46ch] text-sm leading-relaxed text-white/90 sm:text-base">
              Satu tempat untuk mengurus ISBN dan membeli buku terbitan Unpam
              Press. Checkout tamu, transfer manual, status pesanan bisa
              dilacak.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Button
                size="cta"
                className="bg-white text-ink hover:bg-press-red hover:text-white"
                render={<Link href="/toko" />}
              >
                <ShoppingBag />
                Belanja Buku
              </Button>
              <Button
                size="cta"
                variant="outline"
                className="border-white/50 text-white hover:border-white hover:bg-white hover:text-ink"
                render={<Link href="/ajukan-isbn" />}
              >
                Ajukan ISBN
                <ArrowRight />
              </Button>
            </div>

            <ol className="mt-10 grid gap-x-6 gap-y-4 border-t border-white/25 pt-5 sm:grid-cols-2">
              {LANGKAH_ISBN.map((langkah, index) => (
                <li key={langkah.judul} className="flex gap-3">
                  <span className="mt-0.5 font-mono text-[0.6875rem] text-white">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-white">
                      {langkah.judul}
                    </span>
                    <span className="mt-1 block text-xs leading-relaxed text-white/85">
                      {langkah.isi}
                    </span>
                  </span>
                </li>
              ))}
            </ol>

            <p className="mt-6 max-w-[52ch] text-xs leading-relaxed text-white/85">
              Nomor ISBN hanya dicatat setelah ditetapkan secara sah. LPTI-ISBN
              bukan portal resmi Perpustakaan Nasional Republik&nbsp;Indonesia.
            </p>
          </div>

          <div className="press-enter press-enter-delay border-t border-border bg-sheet px-6 py-10 sm:px-10 lg:border-t-0 lg:border-l lg:py-14">
            <div className="flex items-end justify-between gap-4 border-b border-border pb-4">
              <div>
                <h2 className="font-heading text-2xl leading-tight font-semibold tracking-tight sm:text-3xl">
                  Katalog edisi
                </h2>
                <p className="mt-1.5 max-w-[42ch] text-sm leading-relaxed text-muted-foreground">
                  Buku terbitan Unpam Press, langsung dari&nbsp;penerbitnya.
                </p>
              </div>
              <span className="hidden shrink-0 font-mono text-[0.6875rem] tracking-[0.12em] text-muted-foreground uppercase sm:block">
                {products.length} edisi
              </span>
            </div>

            {unggulan ? (
              <div className="mt-5">
                <div className="grid gap-5 sm:grid-cols-[9rem_1fr]">
                  <div className="aspect-[3/4] w-36 overflow-hidden border border-border sm:w-full">
                    <EditionCover product={unggulan} />
                  </div>

                  <div className="flex min-w-0 flex-col justify-between gap-5">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-heading text-xl leading-tight font-semibold sm:text-2xl">
                          {unggulan.title}
                        </h3>
                        <span className="mt-1 shrink-0 font-mono text-[0.6875rem] tracking-[0.08em] text-muted-foreground uppercase">
                          Edisi {String(unggulan.id).padStart(3, "0")}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {unggulan.author}
                      </p>
                      <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                        <span className="font-mono text-lg font-semibold tabular-nums">
                          {formatRupiah(unggulan.price)}
                        </span>
                        <span className="font-mono text-[0.6875rem] tracking-[0.06em] text-muted-foreground uppercase">
                          {unggulan.stock > 0
                            ? `Stok ${unggulan.stock}`
                            : "Stok habis"}
                        </span>
                      </div>
                    </div>

                    <Button
                      size="cta"
                      className="w-full justify-between sm:w-fit"
                      render={<Link href={`/toko/${unggulan.slug}`} />}
                    >
                      Lihat edisi
                      <ArrowUpRight />
                    </Button>
                  </div>
                </div>

                {sisanya.length > 0 ? (
                  <div className="mt-4 border-t border-border">
                    {sisanya.map((product) => (
                      <EditionRow key={product.id} product={product} />
                    ))}
                  </div>
                ) : null}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <Button
                    variant="outline"
                    size="cta"
                    render={<Link href="/toko" />}
                  >
                    Buka katalog lengkap
                    <ArrowRight />
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    Stok &amp; harga diperbarui admin.
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-6 border border-dashed border-border bg-paper p-6">
                <p className="font-heading text-lg font-semibold">
                  {gagal
                    ? "Katalog sedang tidak tersedia."
                    : "Belum ada edisi yang tampil."}
                </p>
                <p className="mt-2 max-w-[48ch] text-sm leading-relaxed text-muted-foreground">
                  {gagal
                    ? "Coba muat ulang halaman. Kamu tetap bisa mengajukan ISBN lewat tombol di samping."
                    : "Admin toko belum menambahkan buku. Coba lagi nanti atau buka katalog lengkap."}
                </p>
                <Button
                  variant="outline"
                  size="cta"
                  className="mt-5"
                  render={<Link href="/toko" />}
                >
                  Buka katalog
                  <ArrowRight />
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="border-b border-border">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:py-16">
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
            <div>
              <h2 className="max-w-[16ch] font-heading text-3xl leading-[1.02] font-semibold tracking-[-0.03em] sm:text-4xl">
                Satu alur, dari meja penulis ke rak toko.
              </h2>
              <p className="mt-4 max-w-[58ch] text-sm leading-relaxed text-muted-foreground sm:text-base">
                ISBN dan toko bukan dua dunia terpisah. Naskah yang selesai
                diurus nomornya, lalu edisinya disiapkan untuk pembaca. Semua
                tahapnya kelihatan dari satu tempat.
              </p>
            </div>

            <ol className="grid grid-cols-2 border-t border-l border-border sm:grid-cols-4">
              {ALUR.map((tahap, index) => (
                <li
                  key={tahap.judul}
                  className="border-r border-b border-border p-4 sm:p-5"
                >
                  <span className="font-mono text-[0.6875rem] tracking-[0.1em] text-press-red">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className="mt-8 font-heading text-base leading-tight font-semibold sm:mt-10">
                    {tahap.judul}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {tahap.isi}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {products.length > 0 ? (
        <section className="border-b border-border bg-sheet">
          <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:py-16">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
              <div>
                <h2 className="font-heading text-3xl leading-tight font-semibold tracking-[-0.03em] sm:text-4xl">
                  Dari rak Unpam Press
                </h2>
                <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-muted-foreground">
                  Pilih edisi, masukkan keranjang, lalu checkout sebagai tamu
                  atau lewat akunmu.
                </p>
              </div>
              <Link
                href="/toko"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-foreground transition-colors hover:text-press-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sheet"
              >
                Lihat semua edisi
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="border-b border-border">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:py-16">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
            <div>
              <h2 className="max-w-[16ch] font-heading text-3xl leading-[1.02] font-semibold tracking-[-0.03em] sm:text-4xl">
                Belanja tanpa drama.
              </h2>
              <p className="mt-4 max-w-[55ch] text-sm leading-relaxed text-muted-foreground sm:text-base">
                Pembayaran dan pengiriman dibuat jelas sejak awal. Kalau ada
                kendala, admin toko bisa dihubungi lewat kontak yang tertera di
                halaman pesanan.
              </p>
            </div>

            <div className="grid border-t border-l border-border sm:grid-cols-3">
              {PILYAR_TOKO.map((pilar) => {
                const Icon = pilar.icon;

                return (
                  <div
                    key={pilar.judul}
                    className="border-r border-b border-border p-5"
                  >
                    <Icon className="size-5 text-press-red" />
                    <p className="mt-6 font-heading text-base font-semibold">
                      {pilar.judul}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                      {pilar.isi}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-ink text-paper">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-12 sm:py-14 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="max-w-[15ch] font-heading text-3xl leading-[1.02] font-semibold tracking-[-0.03em] sm:text-4xl">
              Dua kebutuhan, satu lembar.
            </h2>
            <p className="mt-3 max-w-[55ch] text-sm leading-relaxed text-paper/80">
              Urus ISBN untuk naskahmu, atau cari buku untuk dibaca. Keduanya
              dibuka dari pintu yang sama.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              size="cta"
              className="bg-paper text-ink hover:bg-press-red hover:text-white"
              render={<Link href="/toko" />}
            >
              <ShoppingBag />
              Toko Buku
            </Button>
            <Button
              size="cta"
              variant="outline"
              className="border-paper/40 text-paper hover:border-paper hover:bg-paper hover:text-ink"
              render={<Link href="/ajukan-isbn" />}
            >
              Ajukan ISBN
              <ArrowRight />
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
