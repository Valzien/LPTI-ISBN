import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { EditionCover } from "@/components/store/edition-cover";
import { formatRupiah } from "@/lib/format";
import type { StoreProduct } from "@/lib/types";

/** Baris katalog ringkas untuk daftar buku di beranda. */
export function EditionRow({ product }: { product: StoreProduct }) {
  const habis = product.stock < 1;

  return (
    <Link
      href={`/toko/buku/${product.slug}`}
      className="group grid grid-cols-[3.25rem_1fr_auto] items-center gap-3 rounded-md px-1 py-3 transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
    >
      <div className="aspect-[3/4] w-13 overflow-hidden rounded-sm border border-border">
        <EditionCover product={product} compact />
      </div>

      <div className="min-w-0">
        <p className="line-clamp-2 text-sm leading-snug font-semibold">
          {product.title}
        </p>
        <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
          {product.author}
        </p>
        <p
          className={`mt-1 text-xs ${habis ? "text-press-red" : "text-muted-foreground"}`}
        >
          {habis ? "Stok habis" : `Stok ${product.stock}`}
        </p>
      </div>

      <div className="flex items-center gap-1 self-start pt-0.5 text-right">
        <span className="text-sm font-semibold tabular-nums">
          {formatRupiah(product.price)}
        </span>
        <ArrowUpRight className="size-3.5 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </div>
    </Link>
  );
}
