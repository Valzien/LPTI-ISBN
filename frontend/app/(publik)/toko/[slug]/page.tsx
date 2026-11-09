/* eslint-disable @next/next/no-img-element */
import { ChevronRight, ImageOff, PackageCheck, Truck } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AddToCartForm } from "@/components/store/add-to-cart-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ApiError, apiAssetUrl } from "@/lib/api";
import { formatRupiah, formatTanggal } from "@/lib/format";
import { fetchStoreProduct } from "@/lib/store";
import type { StoreProduct } from "@/lib/types";

export const metadata = { title: "Detail Buku" };

export default async function DetailProdukPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let product: StoreProduct;

  try {
    product = await fetchStoreProduct(slug);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }

    throw error;
  }

  const cover = apiAssetUrl(product.cover_url);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1 text-sm text-muted-foreground"
      >
        <Link href="/" className="hover:text-foreground">
          Beranda
        </Link>
        <ChevronRight className="size-3.5" />
        <Link href="/toko" className="hover:text-foreground">
          Toko
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="line-clamp-1 text-foreground">{product.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[20rem_1fr]">
        <div className="mx-auto w-full max-w-sm lg:sticky lg:top-20 lg:self-start">
          <div className="overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/10">
            {cover ? (
              <img
                src={cover}
                alt={`Cover ${product.title}`}
                className="aspect-[3/4] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[3/4] flex-col items-center justify-center gap-2 text-muted-foreground">
                <ImageOff className="size-10" />
                <span className="text-sm">Belum ada cover</span>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">
                {product.category?.name ?? "Umum"}
              </Badge>
              {product.is_featured ? <Badge>Unggulan</Badge> : null}
              {product.stock > 0 ? (
                <Badge variant="secondary">Stok {product.stock}</Badge>
              ) : (
                <Badge variant="destructive">Stok habis</Badge>
              )}
            </div>

            <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              {product.title}
            </h1>
            {product.subtitle ? (
              <p className="text-sm text-muted-foreground">{product.subtitle}</p>
            ) : null}
            <p className="text-sm text-muted-foreground">
              oleh{" "}
              <span className="font-medium text-foreground">
                {product.author}
              </span>
              {product.publisher ? ` · ${product.publisher}` : ""}
            </p>
          </div>

          <div className="rounded-xl border bg-muted/30 p-4">
            <p className="text-2xl font-semibold">{formatRupiah(product.price)}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Harga belum termasuk ongkir. Ongkir dihitung flat per zona saat
              checkout.
            </p>
          </div>

          <AddToCartForm productId={product.id} stock={product.stock} />

          <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Truck className="size-3.5" />
              Dikirim dari Tangerang Selatan
            </span>
            <span className="inline-flex items-center gap-1.5">
              <PackageCheck className="size-3.5" />
              Berat ± {product.weight_grams} gram
            </span>
          </div>

          <Card>
            <CardContent className="space-y-3 pt-4 text-sm">
              <h2 className="font-heading text-base font-medium">Detail Buku</h2>
              <dl className="grid gap-2 sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">ISBN</dt>
                  <dd>{product.isbn ?? "—"}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Penerbit</dt>
                  <dd>{product.publisher}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Kategori</dt>
                  <dd>{product.category?.name ?? "Umum"}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Terbit</dt>
                  <dd>{formatTanggal(product.published_at)}</dd>
                </div>
              </dl>

              {product.synopsis ? (
                <div className="space-y-1 border-t pt-3">
                  <h3 className="font-medium">Sinopsis</h3>
                  <p className="leading-relaxed whitespace-pre-line text-muted-foreground">
                    {product.synopsis}
                  </p>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Button variant="outline" render={<Link href="/toko" />}>
            Kembali ke katalog
          </Button>
        </div>
      </div>
    </div>
  );
}
