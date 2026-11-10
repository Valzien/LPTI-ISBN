import { Search } from "lucide-react";
import Link from "next/link";

import { Pagination } from "@/components/store/pagination";
import { ProductCard } from "@/components/store/product-card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fetchStoreCategories, fetchStoreProducts } from "@/lib/store";
import type { ApiMeta, StoreCategory, StoreProduct } from "@/lib/types";

export const metadata = {
  title: "Toko Buku Unpam Press",
  description:
    "Katalog buku terbitan Unpam Press. Checkout sebagai tamu, bayar transfer, dan lacak pesanan.",
};

type SearchParams = Record<string, string | string[] | undefined>;

function satu(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

const SORT_OPTIONS = [
  { value: "newest", label: "Terbaru" },
  { value: "price_asc", label: "Harga termurah" },
  { value: "price_desc", label: "Harga termahal" },
  { value: "title", label: "Judul A–Z" },
];

const SELECT_CLASS =
  "h-11 w-full rounded-sm border border-input bg-card px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-paper";

export default async function TokoPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const q = satu(params.q);
  const category = satu(params.category);
  const sortParam = satu(params.sort);
  const sort = SORT_OPTIONS.some((option) => option.value === sortParam)
    ? (sortParam as "newest" | "price_asc" | "price_desc" | "title")
    : "newest";
  const page = Math.max(1, Number(satu(params.page)) || 1);

  let products: StoreProduct[] = [];
  let meta: ApiMeta = {
    current_page: 1,
    last_page: 1,
    per_page: 12,
    total: 0,
  };
  let categories: StoreCategory[] = [];
  let galat: string | null = null;

  try {
    const [daftar, kategori] = await Promise.all([
      fetchStoreProducts({
        q: q || undefined,
        category: category || undefined,
        sort,
        page,
        per_page: 12,
      }),
      fetchStoreCategories(),
    ]);

    products = daftar.data;
    meta = daftar.meta;
    categories = kategori;
  } catch {
    galat =
      "Katalog belum bisa dimuat. Coba muat ulang halaman atau kembali sebentar lagi.";
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="font-heading text-3xl leading-tight font-semibold tracking-[-0.03em] sm:text-4xl">
            Katalog Unpam Press
          </h1>
          <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-muted-foreground">
            Beli langsung dari penerbit. Checkout tanpa akun pun bisa — simpan
            tautan pesanan untuk melacak status dan mengunggah bukti transfer.
          </p>
        </div>
        <p className="font-mono text-[0.6875rem] tracking-[0.12em] text-muted-foreground uppercase">
          Lembar 01 · {meta.total} edisi
        </p>
      </div>

      {galat ? (
        <Alert variant="destructive" className="mt-6">
          <AlertDescription>{galat}</AlertDescription>
        </Alert>
      ) : null}

      <form
        action="/toko"
        method="get"
        className="mt-6 grid gap-3 border-b border-border pb-6 sm:grid-cols-[1fr_12rem_12rem_auto]"
      >
        <div className="relative">
          <label htmlFor="q" className="sr-only">
            Cari buku
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="q"
            name="q"
            defaultValue={q}
            placeholder="Cari judul, penulis, atau ISBN"
            className="h-11 pl-9"
          />
        </div>

        <div>
          <label htmlFor="category" className="sr-only">
            Filter kategori
          </label>
          <select
            id="category"
            name="category"
            defaultValue={category}
            className={SELECT_CLASS}
          >
            <option value="">Semua kategori</option>
            {categories.map((item) => (
              <option key={item.id} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="sort" className="sr-only">
            Urutkan buku
          </label>
          <select
            id="sort"
            name="sort"
            defaultValue={sort}
            className={SELECT_CLASS}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <Button
          type="submit"
          size="cta"
          className="h-11 px-5 text-xs sm:h-11"
        >
          Terapkan
        </Button>
      </form>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <h2 className="font-sans font-normal">
          {meta.total > 0
            ? `${meta.total} buku ditemukan`
            : "Belum ada buku yang cocok"}
          {q ? ` untuk “${q}”` : ""}
        </h2>
        {q || category || sort !== "newest" ? (
          <Link
            href="/toko"
            className="inline-flex min-h-9 items-center text-sm font-semibold text-press-blue underline-offset-4 hover:underline"
          >
            Reset filter
          </Link>
        ) : null}
      </div>

      {products.length > 0 ? (
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-6 border border-dashed border-border bg-sheet p-6 sm:p-8">
          <p className="font-heading text-xl font-semibold">
            {galat ? "Katalog sedang tidak tersedia." : "Belum ada buku yang cocok."}
          </p>
          <p className="mt-2 max-w-[55ch] text-sm leading-relaxed text-muted-foreground">
            {galat
              ? "Coba muat ulang halaman. Kalau masih kosong, kembali lagi nanti."
              : "Coba kata kunci lain, pilih kategori yang berbeda, atau lihat semua buku."}
          </p>
          <Button
            variant="outline"
            size="cta"
            className="mt-5"
            render={<Link href="/toko" />}
          >
            Lihat semua buku
          </Button>
        </div>
      )}

      <div className="mt-8">
        <Pagination
          basePath="/toko"
          currentPage={meta.current_page}
          lastPage={meta.last_page}
          query={{
            q: q || undefined,
            category: category || undefined,
            sort: sort !== "newest" ? sort : undefined,
          }}
        />
      </div>
    </div>
  );
}
