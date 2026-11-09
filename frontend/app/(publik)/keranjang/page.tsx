/* eslint-disable @next/next/no-img-element */
import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import Link from "next/link";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiAssetUrl } from "@/lib/api";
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
      "Keranjang belum bisa dimuat. Pastikan backend berjalan lalu muat ulang halaman.";
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">
        Keranjang
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {cart.count} buku siap dipesan.
      </p>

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
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-base">Keranjang masih kosong</CardTitle>
            <CardDescription>
              Pilih buku dari katalog Unpam Press untuk mulai belanja.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button render={<Link href="/toko" />}>
              <ShoppingBag />
              Buka katalog
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
          <div className="space-y-3">
            {cart.items.map((item) => {
              const cover = apiAssetUrl(item.product.cover_url);

              return (
                <Card key={item.id}>
                  <CardContent className="flex gap-4 pt-4">
                    <div className="w-16 shrink-0 overflow-hidden rounded-md bg-muted ring-1 ring-foreground/10">
                      {cover ? (
                        <img
                          src={cover}
                          alt={`Cover ${item.product.title}`}
                          className="aspect-[3/4] w-full object-cover"
                        />
                      ) : (
                        <div className="aspect-[3/4] w-full bg-muted" />
                      )}
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <div>
                        <Link
                          href={`/toko/${item.product.slug}`}
                          className="line-clamp-2 font-medium hover:underline"
                        >
                          {item.product.title}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {item.product.author} · stok {item.product.stock}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-end justify-between gap-3">
                        <div className="flex items-end gap-2">
                          <form
                            action={ubahJumlahAction}
                            className="flex items-end gap-2"
                          >
                            <input
                              type="hidden"
                              name="item_id"
                              value={item.id}
                            />
                            <Input
                              name="quantity"
                              type="number"
                              min={1}
                              max={item.product.stock}
                              defaultValue={item.quantity}
                              aria-label={`Jumlah ${item.product.title}`}
                              className="h-8 w-20"
                            />
                            <Button type="submit" variant="outline" size="sm">
                              Perbarui
                            </Button>
                          </form>

                          <form action={hapusItemKeranjangAction}>
                            <input
                              type="hidden"
                              name="item_id"
                              value={item.id}
                            />
                            <Button
                              type="submit"
                              variant="ghost"
                              size="sm"
                              aria-label={`Hapus ${item.product.title}`}
                            >
                              <Trash2 />
                              Hapus
                            </Button>
                          </form>
                        </div>

                        <p className="text-sm font-semibold">
                          {formatRupiah(item.subtotal)}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}

            <form action={kosongkanKeranjangAction}>
              <Button type="submit" variant="ghost" size="sm">
                <Trash2 />
                Kosongkan keranjang
              </Button>
            </form>
          </div>

          <Card className="h-fit lg:sticky lg:top-20">
            <CardHeader>
              <CardTitle className="text-base">Ringkasan</CardTitle>
              <CardDescription>
                Ongkir dihitung setelah pilih zona saat checkout.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-semibold">
                  {formatRupiah(cart.subtotal)}
                </span>
              </div>
              <Button className="w-full" render={<Link href="/checkout" />}>
                Lanjut ke Checkout
                <ArrowRight />
              </Button>
              <Button
                variant="outline"
                className="w-full"
                render={<Link href="/toko" />}
              >
                Tambah buku lain
              </Button>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Tamu tidak perlu daftar. Setelah checkout, simpan link pesanan
                untuk unggah bukti transfer dan lacak status.
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
