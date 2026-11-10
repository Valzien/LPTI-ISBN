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

function nomorEdisi(id: number): string {
  return String(id).padStart(3, "0");
}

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
          href="/"
          className="inline-flex min-h-9 items-center transition-colors hover:text-foreground"
        >
          Beranda
        </Link>
        <ChevronRight className="size-3.5" />
        <Link
          href="/toko"
          className="inline-flex min-h-9 items-center transition-colors hover:text-foreground"
        >
          Toko
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="line-clamp-1 text-foreground">{product.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,22rem)_1fr] lg:gap-12">
        <div className="mx-auto w-full max-w-sm lg:sticky lg:top-28 lg:self-start">
          <div className="overflow-hidden border border-border bg-muted">
            <div className="aspect-[3/4] w-full">
              <EditionCover product={product} />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between border-b border-border pb-2 font-mono text-[0.6875rem] tracking-[0.1em] text-muted-foreground uppercase">
            <span>Edisi {nomorEdisi(product.id)}</span>
            <span>{product.publisher}</span>
          </div>
        </div>

        <div className="min-w-0 space-y-7">
          <div className="border-b border-border pb-5">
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

            <h1 className="mt-4 font-heading text-3xl leading-[1.02] font-semibold tracking-[-0.03em] sm:text-4xl">
              {product.title}
            </h1>
            {product.subtitle ? (
              <p className="mt-2 max-w-[62ch] text-base leading-relaxed text-muted-foreground">
                {product.subtitle}
              </p>
            ) : null}
            <p className="mt-3 text-sm text-muted-foreground">
              oleh{" "}
              <span className="font-semibold text-foreground">
                {product.author}
              </span>
              {product.publisher ? ` · ${product.publisher}` : ""}
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-[1fr_auto] sm:items-start">
            <div>
              <p className="font-mono text-3xl font-semibold tracking-tight tabular-nums">
                {formatRupiah(product.price)}
              </p>
              <p className="mt-2 max-w-[52ch] text-xs leading-relaxed text-muted-foreground">
                Harga belum termasuk ongkir. Ongkir dihitung flat per zona saat&nbsp;checkout.
              </p>
            </div>
            <div className="grid gap-1 font-mono text-[0.6875rem] tracking-[0.06em] text-muted-foreground uppercase sm:text-right">
              <span>Berat ± {product.weight_grams} g</span>
              <span>Dikirim dari Tangerang Selatan</span>
            </div>
          </div>

          <div className="border-y border-border py-5">
            <AddToCartForm productId={product.id} stock={product.stock} />
          </div>

          <dl className="grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
            <div className="border-b border-border pb-2">
              <dt className="font-mono text-[0.6875rem] tracking-[0.08em] text-muted-foreground uppercase">
                ISBN
              </dt>
              <dd className="mt-1">{product.isbn ?? "Belum dicatat"}</dd>
            </div>
            <div className="border-b border-border pb-2">
              <dt className="font-mono text-[0.6875rem] tracking-[0.08em] text-muted-foreground uppercase">
                Penerbit
              </dt>
              <dd className="mt-1">{product.publisher}</dd>
            </div>
            <div className="border-b border-border pb-2">
              <dt className="font-mono text-[0.6875rem] tracking-[0.08em] text-muted-foreground uppercase">
                Kategori
              </dt>
              <dd className="mt-1">{product.category?.name ?? "Umum"}</dd>
            </div>
            <div className="border-b border-border pb-2">
              <dt className="font-mono text-[0.6875rem] tracking-[0.08em] text-muted-foreground uppercase">
                Terbit
              </dt>
              <dd className="mt-1">{formatTanggal(product.published_at)}</dd>
            </div>
          </dl>

          {product.synopsis ? (
            <section className="border-t border-border pt-5">
              <h2 className="font-heading text-xl font-semibold">Sinopsis</h2>
              <p className="mt-3 max-w-[68ch] text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                {product.synopsis}
              </p>
            </section>
          ) : null}

          <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Truck className="size-3.5 text-press-red" />
              Dikirim dari Tangerang Selatan
            </span>
            <span className="inline-flex items-center gap-1.5">
              <PackageCheck className="size-3.5 text-press-red" />
              Berat ± {product.weight_grams} gram
            </span>
          </div>

          <Button
            variant="outline"
            size="cta"
            render={<Link href="/toko" />}
          >
            Kembali ke katalog
          </Button>
        </div>
      </div>
    </div>
  );
}
