/* eslint-disable @next/next/no-img-element */
import { BookOpen, ImageOff } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { apiAssetUrl } from "@/lib/api";
import { formatRupiah } from "@/lib/format";
import type { StoreProduct } from "@/lib/types";

interface ProductCardProps {
  product: StoreProduct;
  /** Sembunyikan harga bila dipakai di ringkasan admin. */
  showPrice?: boolean;
}

/**
 * Kartu produk katalog toko. Memakai <img> biasa agar host cover (backend
 * lokal / object storage produksi) tidak perlu didaftarkan di next.config.
 */
export function ProductCard({ product, showPrice = true }: ProductCardProps) {
  const cover = apiAssetUrl(product.cover_url);
  const habis = product.stock < 1;

  return (
    <Link
      href={`/toko/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10 transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-muted">
        {cover ? (
          <img
            src={cover}
            alt={`Cover ${product.title}`}
            className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            loading="lazy"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <ImageOff className="size-8" />
            <span className="text-xs">Belum ada cover</span>
          </div>
        )}

        <div className="absolute top-2 left-2 flex flex-col items-start gap-1">
          {product.is_featured ? <Badge>Unggulan</Badge> : null}
          {habis ? <Badge variant="destructive">Stok habis</Badge> : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3">
        <p className="text-xs text-muted-foreground">
          {product.category?.name ?? "Umum"}
        </p>
        <h3 className="line-clamp-2 text-sm leading-snug font-medium">
          {product.title}
        </h3>
        <p className="line-clamp-1 text-xs text-muted-foreground">
          {product.author}
        </p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          {showPrice ? (
            <span className="text-sm font-semibold">
              {formatRupiah(product.price)}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <BookOpen className="size-3" />
              {product.stock} stok
            </span>
          )}
          {showPrice ? (
            <span className="text-xs text-muted-foreground">
              Stok {product.stock}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
