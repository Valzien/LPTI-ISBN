import { Search } from "lucide-react";
import Link from "next/link";

import { Pagination } from "@/components/store/pagination";
import { ProductCard } from "@/components/store/product-card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  fetchStoreCategories,
  fetchStoreProducts,
} from "@/lib/store";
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
      "Katalog belum bisa dimuat. Pastikan backend berjalan, lalu coba lagi.";
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="mb-8 space-y-2">
        <p className="text-xs font-medium tracking-wide text-primary uppercase">
          Toko Buku
        </p>
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          Katalog Unpam Press
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Beli langsung dari penerbit. Checkout tanpa akun pun bisa — simpan
          link pesanan untuk melacak status.
        </p>
      </div>

      {galat ? (
        <Alert variant="destructive" className="mb-6">
          <AlertDescription>{galat}</AlertDescription>
        </Alert>
      ) : null}

      <Card className="mb-6">
        <CardContent className="pt-4">
          <form
            action="/toko"
            method="get"
            className="grid gap-3 sm:grid-cols-[1fr_12rem_12rem_auto]"
          >
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                name="q"
                defaultValue={q}
                placeholder="Cari judul, penulis, atau ISBN"
                className="pl-8"
              />
            </div>
            <select
              name="category"
              defaultValue={category}
              aria-label="Filter kategori"
              className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value="">Semua kategori</option>
              {categories.map((item) => (
                <option key={item.id} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
            <select
              name="sort"
              defaultValue={sort}
              aria-label="Urutkan produk"
              className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <Button type="submit">Terapkan</Button>
          </form>
        </CardContent>
      </Card>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <p>
          {meta.total > 0
            ? `${meta.total} buku ditemukan`
            : "Belum ada buku yang cocok"}
          {q ? ` untuk “${q}”` : ""}
        </p>
        {q || category || sort !== "newest" ? (
          <Link
            href="/toko"
            className="text-primary underline-offset-4 hover:underline"
          >
            Reset filter
          </Link>
        ) : null}
      </div>

      {products.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Katalog masih kosong</CardTitle>
            <CardDescription>
              Admin toko belum menambahkan produk yang tampil. Coba kata kunci
              lain atau kembali nanti.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" render={<Link href="/toko" />}>
              Lihat semua buku
            </Button>
          </CardContent>
        </Card>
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
