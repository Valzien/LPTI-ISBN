import Link from "next/link";

import { EditionCover } from "@/components/store/edition-cover";
import { formatRupiah } from "@/lib/format";
import type { StoreProduct } from "@/lib/types";

interface ProductCardProps {
  product: StoreProduct;
  /** Sembunyikan harga bila dipakai di ringkasan admin. */
  showPrice?: boolean;
}

/** Kartu katalog: sampul, judul, penulis, harga, dan status stok. */
export function ProductCard({ product, showPrice = true }: ProductCardProps) {
  const habis = product.stock < 1;

  return (
    <Link
      href={`/toko/buku/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card shadow-[0_1px_2px_color-mix(in_oklab,var(--ink)_4%,transparent)] transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-[0_10px_24px_color-mix(in_oklab,var(--ink)_8%,transparent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-muted">
        <div className="size-full transition-transform duration-300 group-hover:scale-[1.02]">
          <EditionCover product={product} />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <p className="line-clamp-1 text-xs font-medium text-muted-foreground">
          {product.category?.name ?? "Umum"}
        </p>

        <h3 className="line-clamp-2 text-[0.9375rem] leading-snug font-semibold">
          {product.title}
        </h3>
        <p className="line-clamp-1 text-sm text-muted-foreground">
          {product.author}
        </p>

        <div className="mt-3 flex items-end justify-between gap-2">
          {showPrice ? (
            <span className="text-sm font-semibold tabular-nums">
              {formatRupiah(product.price)}
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">Tanpa harga</span>
          )}
          <span
            className={`text-xs ${habis ? "font-medium text-press-red" : "text-muted-foreground"}`}
          >
            {habis ? "Stok habis" : `Stok ${product.stock}`}
          </span>
        </div>
      </div>
    </Link>
  );
}
