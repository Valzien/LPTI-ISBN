import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import Link from "next/link";

import { EditionCover } from "@/components/store/edition-cover";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatRupiah } from "@/lib/format";
import {
  hapusItemKeranjangAction,
  kosongkanKeranjangAction,
  ubahJumlahAction,
} from "@/lib/store-actions";
import { fetchCart } from "@/lib/store";
import type { StoreCart } from "@/lib/types";

export const metadata = { title: "Keranjang Belanja" };

type SearchParams = Record<string, string | string[] | undefined>;

function satu(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function KeranjangPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const pesan = satu(params.pesan);
  const galat = satu(params.galat);

  let cart: StoreCart = { items: [], subtotal: 0, count: 0 };
  let error: string | null = null;

  try {
    cart = await fetchCart();
  } catch {
    error =
      "Keranjang belum bisa dimuat. Coba muat ulang halaman atau kembali sebentar lagi.";
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-5">
        <div>
          <h1 className="font-heading text-3xl leading-tight font-semibold tracking-[-0.03em] sm:text-4xl">
            Keranjang
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {cart.count} buku siap dipesan.
          </p>
        </div>
        <p className="font-mono text-[0.6875rem] tracking-[0.12em] text-muted-foreground uppercase">
          Lembar 01 · Keranjang
        </p>
      </div>

      {pesan ? (
        <Alert className="mt-4">
          <AlertDescription>{pesan}</AlertDescription>
        </Alert>
      ) : null}
      {galat ? (
        <Alert variant="destructive" className="mt-4">
          <AlertDescription>{galat}</AlertDescription>
        </Alert>
      ) : null}
      {error ? (
        <Alert variant="destructive" className="mt-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      {cart.items.length === 0 ? (
        <div className="mt-6 border border-dashed border-border bg-sheet p-6 sm:p-8">
          <p className="font-heading text-xl font-semibold">
            Keranjang masih kosong.
          </p>
          <p className="mt-2 max-w-[55ch] text-sm leading-relaxed text-muted-foreground">
            Pilih buku dari katalog Unpam Press untuk mulai belanja. Kamu bisa
            checkout sebagai tamu tanpa membuat akun.
          </p>
          <Button
            size="cta"
            className="mt-5"
            render={<Link href="/toko" />}
          >
            <ShoppingBag />
            Buka katalog
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_21rem]">
          <div className="border-y border-border">
            {cart.items.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 border-b border-border py-5 last:border-b-0"
              >
                <div className="aspect-[3/4] w-20 shrink-0 overflow-hidden border border-border bg-muted">
                  <EditionCover product={item.product} compact />
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        href={`/toko/${item.product.slug}`}
                        className="line-clamp-2 font-heading text-base leading-tight font-semibold transition-colors hover:text-press-blue"
                      >
                        {item.product.title}
                      </Link>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {item.product.author} · stok {item.product.stock}
                      </p>
                    </div>
                    <p className="shrink-0 font-mono text-sm font-semibold tabular-nums">
                      {formatRupiah(item.subtotal)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-end gap-2">
                    <form
                      action={ubahJumlahAction}
                      className="flex items-end gap-2"
                    >
                      <input type="hidden" name="item_id" value={item.id} />
                      <Input
                        name="quantity"
                        type="number"
                        min={1}
                        max={item.product.stock}
                        defaultValue={item.quantity}
                        aria-label={`Jumlah ${item.product.title}`}
                        className="h-10 w-20"
                      />
                      <Button
                        type="submit"
                        variant="outline"
                        size="sm"
                        className="h-10 px-3 text-xs"
                      >
                        Perbarui
                      </Button>
                    </form>

                    <form action={hapusItemKeranjangAction}>
                      <input type="hidden" name="item_id" value={item.id} />
                      <Button
                        type="submit"
                        variant="ghost"
                        size="sm"
                        className="h-10 px-3 text-xs text-destructive hover:bg-destructive/10"
                        aria-label={`Hapus ${item.product.title}`}
                      >
                        <Trash2 />
                        Hapus
                      </Button>
                    </form>
                  </div>
                </div>
              </div>
            ))}

            <div className="py-3">
              <form action={kosongkanKeranjangAction}>
                <Button
                  type="submit"
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:bg-destructive/10"
                >
                  <Trash2 />
                  Kosongkan keranjang
                </Button>
              </form>
            </div>
          </div>

          <aside className="h-fit border border-border bg-sheet p-5 lg:sticky lg:top-28">
            <h2 className="font-heading text-xl font-semibold">Ringkasan</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Ongkir dihitung setelah kamu memilih zona saat checkout.
            </p>

            <div className="mt-5 flex items-baseline justify-between border-t border-border pt-4 text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-mono text-base font-semibold tabular-nums">
                {formatRupiah(cart.subtotal)}
              </span>
            </div>

            <Button
              size="cta"
              className="mt-5 w-full justify-between"
              render={<Link href="/checkout" />}
            >
              Lanjut ke Checkout
              <ArrowRight />
            </Button>
            <Button
              variant="outline"
              size="cta"
              className="mt-2 w-full"
              render={<Link href="/toko" />}
            >
              Tambah buku lain
            </Button>

            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              Tamu tidak perlu daftar. Setelah checkout, simpan tautan pesanan
              untuk mengunggah bukti transfer dan melacak status.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
