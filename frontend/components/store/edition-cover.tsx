/* eslint-disable @next/next/no-img-element */
import { apiAssetUrl } from "@/lib/api";
import type { StoreProduct } from "@/lib/types";

const FIELDS = [
  "bg-press-blue text-white",
  "bg-press-red text-white",
  "bg-ink text-paper",
  "bg-secondary text-ink",
];

function nomorEdisi(id: number): string {
  return String(id).padStart(3, "0");
}

function RegistrationMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-5 opacity-40"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 1v6M12 17v6M1 12h6M17 12h6" />
    </svg>
  );
}

interface EditionCoverProps {
  product: StoreProduct;
  compact?: boolean;
  className?: string;
}

/**
 * Sampul edisi. Bila cover asli belum diunggah, buku tetap tampil sebagai
 * edisi tipografis Unpam Press — bukan kotak kosong atau ikon gambar rusak.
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
        className={`relative flex h-full w-full flex-col justify-between overflow-hidden p-2 ${field} ${className}`}
        aria-hidden="true"
      >
        <div className="flex justify-end">
          <RegistrationMark />
        </div>
        <span className="font-mono text-[0.6875rem] leading-none tracking-[0.08em]">
          {nomorEdisi(product.id)}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden p-3 ${field} ${className}`}
      aria-hidden="true"
    >
      <div className="flex items-start justify-between gap-2 text-[0.6875rem] font-semibold tracking-[0.14em] uppercase">
        <span>Unpam Press</span>
        <RegistrationMark />
      </div>

      <div className="space-y-1.5">
        <p className="line-clamp-4 font-heading text-xl leading-[0.98] font-semibold sm:text-2xl">
          {product.title}
        </p>
        <p className="line-clamp-2 text-[0.6875rem] leading-snug">
          {product.author}
        </p>
      </div>

      <div className="flex items-end justify-between gap-2 text-[0.6875rem] tracking-[0.08em] uppercase">
        <span className="line-clamp-1 min-w-0">
          {product.category?.name ?? "Umum"}
        </span>
        <span className="max-w-[62%] truncate text-right font-mono">
          {product.isbn ? `ISBN ${product.isbn}` : `Edisi ${nomorEdisi(product.id)}`}
        </span>
      </div>
    </div>
  );
}
