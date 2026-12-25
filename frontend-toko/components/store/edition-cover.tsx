/* eslint-disable @next/next/no-img-element */
import { BookOpen } from "lucide-react";

import { apiAssetUrl } from "@/lib/api";
import type { StoreProduct } from "@/lib/types";

const FIELDS = [
  "bg-press-blue text-white",
  "bg-ink text-paper",
  "bg-accent text-accent-foreground",
  "bg-secondary text-foreground",
];

interface EditionCoverProps {
  product: StoreProduct;
  compact?: boolean;
  className?: string;
}

/**
 * Sampul buku. Bila cover asli belum diunggah, buku tetap tampil sebagai
 * sampul tipografis Unpam Press — bukan kotak kosong atau ikon gambar rusak.
 */
export function EditionCover({
  product,
  compact = false,
  className = "",
}: EditionCoverProps) {
  const cover = apiAssetUrl(product.cover_url);

  if (cover) {
    return (
      <img
        src={cover}
        alt={`Sampul ${product.title}`}
        loading="lazy"
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  const field = FIELDS[product.id % FIELDS.length];

  if (compact) {
    return (
      <div
        className={`flex h-full w-full items-center justify-center overflow-hidden ${field} ${className}`}
        aria-hidden="true"
      >
        <BookOpen className="size-5 opacity-80" />
      </div>
    );
  }

  return (
    <div
      className={`flex h-full w-full flex-col justify-between overflow-hidden p-4 ${field} ${className}`}
      aria-hidden="true"
    >
      <p className="text-[0.625rem] font-medium">Unpam Press</p>

      <div className="space-y-2">
        <p className="line-clamp-4 text-lg leading-tight font-semibold tracking-[-0.01em] sm:text-xl">
          {product.title}
        </p>
        <p className="line-clamp-2 text-xs leading-snug">
          {product.author}
        </p>
      </div>

      <p className="line-clamp-1 text-[0.625rem]">
        {product.isbn ? `ISBN ${product.isbn}` : (product.category?.name ?? "Umum")}
      </p>
    </div>
  );
}
