import { ChevronRight, PackageCheck, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";

import { AddToCartForm } from "@/components/store/add-to-cart-form";
import { EditionCover } from "@/components/store/edition-cover";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { formatRupiah, formatTanggal } from "@/lib/format";
import { fetchStoreProduct } from "@/lib/store";
import type { StoreProduct } from "@/lib/types";

const ambilProduk = cache(fetchStoreProduct);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  try {
    const product = await ambilProduk(slug);

    return {
      title: product.title,
      description:
        product.subtitle ??
        product.synopsis?.slice(0, 160) ??
        `Buku terbitan Unpam Press oleh ${product.author}.`,
    };
  } catch {
    return { title: "Detail Buku" };
  }
}

export default async function DetailProdukPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let product: StoreProduct;

  try {
    product = await ambilProduk(slug);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }

    throw error;
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:py-10">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1 text-sm text-muted-foreground"
      >
        <Link
          href="/toko"
          className="inline-flex min-h-9 items-center transition-colors hover:text-foreground"
        >
          Beranda
        </Link>
        <ChevronRight className="size-3.5" />
        <Link
          href="/toko/katalog"
          className="inline-flex min-h-9 items-center transition-colors hover:text-foreground"
        >
          Katalog
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="line-clamp-1 text-foreground">{product.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-12">
        <div className="mx-auto w-full max-w-sm lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-lg border border-border bg-muted shadow-[0_1px_2px_color-mix(in_oklab,var(--ink)_4%,transparent)]">
            <div className="aspect-[3/4] w-full">
              <EditionCover product={product} />
            </div>
          </div>
          {product.publisher ? (
            <p className="mt-3 text-center text-xs text-muted-foreground">
              Diterbitkan oleh {product.publisher}
            </p>
          ) : null}
        </div>

        <div className="min-w-0 space-y-8">
          <div>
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

            <h1 className="mt-4 text-3xl leading-tight font-semibold sm:text-4xl">
              {product.title}
            </h1>
            {product.subtitle ? (
              <p className="mt-2 max-w-[62ch] text-base leading-relaxed text-muted-foreground">
                {product.subtitle}
              </p>
            ) : null}
            <p className="mt-3 text-sm text-muted-foreground">
              oleh{" "}
              <span className="font-medium text-foreground">
                {product.author}
              </span>
              {product.publisher ? ` · ${product.publisher}` : ""}
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-[1fr_auto] sm:items-start">
            <div>
              <p className="text-3xl font-semibold tracking-tight tabular-nums">
                {formatRupiah(product.price)}
              </p>
              <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-muted-foreground">
                Harga belum termasuk ongkir. Ongkir dihitung per zona saat
                checkout.
              </p>
            </div>
            <div className="grid gap-1 text-sm text-muted-foreground sm:text-right">
              <span>Berat ± {product.weight_grams} g</span>
              <span>Dikirim dari Tangerang Selatan</span>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-5">
            <AddToCartForm productId={product.id} stock={product.stock} />
          </div>

          <dl className="grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
            <div className="border-b border-border pb-2.5">
              <dt className="text-xs text-muted-foreground">ISBN</dt>
              <dd className="mt-1 font-mono text-[0.8125rem]">
                {product.isbn ?? "Belum dicatat"}
              </dd>
            </div>
            <div className="border-b border-border pb-2.5">
              <dt className="text-xs text-muted-foreground">Penerbit</dt>
              <dd className="mt-1">{product.publisher}</dd>
            </div>
            <div className="border-b border-border pb-2.5">
              <dt className="text-xs text-muted-foreground">Kategori</dt>
              <dd className="mt-1">{product.category?.name ?? "Umum"}</dd>
            </div>
            <div className="border-b border-border pb-2.5">
              <dt className="text-xs text-muted-foreground">Terbit</dt>
              <dd className="mt-1">{formatTanggal(product.published_at)}</dd>
            </div>
          </dl>

          {product.synopsis ? (
            <section>
              <h2 className="text-xl font-semibold">Sinopsis</h2>
              <p className="mt-3 max-w-[68ch] text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                {product.synopsis}
              </p>
            </section>
          ) : null}

          <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Truck className="size-3.5 text-press-blue" />
              Dikirim dari Tangerang Selatan
            </span>
            <span className="inline-flex items-center gap-1.5">
              <PackageCheck className="size-3.5 text-press-blue" />
              Berat ± {product.weight_grams} gram
            </span>
          </div>

          <Button
            variant="outline"
            render={<Link href="/toko/katalog" />}
          >
            Kembali ke katalog
          </Button>
        </div>
      </div>
    </div>
  );
}
