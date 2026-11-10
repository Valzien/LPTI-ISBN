import Link from "next/link";

import { EditionCover } from "@/components/store/edition-cover";
import { formatRupiah } from "@/lib/format";
import type { StoreProduct } from "@/lib/types";

interface ProductCardProps {
  product: StoreProduct;
  /** Sembunyikan harga bila dipakai di ringkasan admin. */
  showPrice?: boolean;
}

/** Kartu edisi katalog: sampul, nomor edisi, harga, dan status stok. */
export function ProductCard({ product, showPrice = true }: ProductCardProps) {
  const habis = product.stock < 1;

  return (
    <Link
      href={`/toko/${product.slug}`}
      className="group press-misregister flex flex-col border border-border bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden border-b border-border bg-muted">
        <div className="size-full transition-transform duration-300 group-hover:scale-[1.02]">
          <EditionCover product={product} />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <div className="flex items-center justify-between gap-2 font-mono text-[0.6875rem] tracking-[0.1em] text-muted-foreground uppercase">
          <span className="line-clamp-1">
            {product.category?.name ?? "Umum"}
          </span>
          <span className="shrink-0">
            Edisi {String(product.id).padStart(3, "0")}
          </span>
        </div>

        <h3 className="line-clamp-2 font-heading text-base leading-tight font-semibold">
          {product.title}
        </h3>
        <p className="line-clamp-1 text-xs text-muted-foreground">
          {product.author}
        </p>

        <div className="mt-auto flex items-end justify-between gap-2 border-t border-border pt-2.5">
          {showPrice ? (
            <span className="font-mono text-sm font-semibold tabular-nums">
              {formatRupiah(product.price)}
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">Tanpa harga</span>
          )}
          <span
            className={`font-mono text-[0.6875rem] tracking-[0.08em] uppercase ${
              habis ? "text-press-red" : "text-muted-foreground"
            }`}
          >
            {habis ? "Habis" : `Stok ${product.stock}`}
          </span>
        </div>
      </div>
    </Link>
  );
}
