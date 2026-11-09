import { Plus } from "lucide-react";
import Link from "next/link";

import { Pagination } from "@/components/store/pagination";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiFetchWithMeta } from "@/lib/api";
import { formatRupiah } from "@/lib/format";
import type { ApiMeta, StoreProduct } from "@/lib/types";

export const metadata = { title: "Produk Toko" };

type SearchParams = Record<string, string | string[] | undefined>;

function satu(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

const STATUS_OPTIONS = [
  { value: "", label: "Semua status" },
  { value: "active", label: "Aktif" },
  { value: "inactive", label: "Nonaktif" },
  { value: "out_of_stock", label: "Stok habis" },
];

export default async function AdminProdukTokoPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const q = satu(params.q);
  const status = satu(params.status);
  const page = Math.max(1, Number(satu(params.page)) || 1);
  const pesan = satu(params.pesan);
  const galat = satu(params.galat);

  const query = new URLSearchParams({ page: String(page), per_page: "15" });

  if (q) query.set("q", q);
  if (status) query.set("status", status);

  let products: StoreProduct[] = [];
  let meta: ApiMeta = {
    current_page: 1,
    last_page: 1,
    per_page: 15,
    total: 0,
  };
  let error: string | null = null;

  try {
    const hasil = await apiFetchWithMeta<StoreProduct[]>(
      `/api/v1/admin/store/products?${query.toString()}`,
    );

    products = hasil.data;
    meta = hasil.meta;
  } catch {
    error = "Daftar produk belum bisa dimuat.";
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            Produk Toko
          </h1>
          <p className="text-sm text-muted-foreground">
            Kelola katalog, harga, stok, dan cover buku.
          </p>
        </div>
        <Button render={<Link href="/admin/toko/produk/baru" />}>
          <Plus />
          Tambah Produk
        </Button>
      </div>

      {pesan ? (
        <Alert>
          <AlertDescription>{pesan}</AlertDescription>
        </Alert>
      ) : null}
      {galat ? (
        <Alert variant="destructive">
          <AlertDescription>{galat}</AlertDescription>
        </Alert>
      ) : null}
      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <Card>
        <CardContent className="pt-4">
          <form
            action="/admin/toko/produk"
            method="get"
            className="grid gap-3 sm:grid-cols-[1fr_12rem_auto_auto]"
          >
            <Input
              name="q"
              defaultValue={q}
              placeholder="Cari judul, penulis, atau ISBN"
            />
            <select
              name="status"
              defaultValue={status}
              aria-label="Filter status"
              className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <Button type="submit">Terapkan</Button>
            <Button
              variant="outline"
              render={<Link href="/admin/toko/produk" />}
            >
              Reset
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Daftar Produk</CardTitle>
          <CardDescription>{meta.total} produk terdaftar.</CardDescription>
        </CardHeader>
        <CardContent>
          {products.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Belum ada produk yang cocok.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produk</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead className="text-right">Harga</TableHead>
                  <TableHead className="text-right">Stok</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      <p className="font-medium">{product.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {product.author}
                        {product.isbn ? ` · ${product.isbn}` : ""}
                      </p>
                    </TableCell>
                    <TableCell>
                      {product.category?.name ?? "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatRupiah(product.price)}
                    </TableCell>
                    <TableCell className="text-right">
                      {product.stock}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {product.is_active ? (
                          <Badge variant="secondary">Aktif</Badge>
                        ) : (
                          <Badge variant="outline">Nonaktif</Badge>
                        )}
                        {product.is_featured ? (
                          <Badge>Unggulan</Badge>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        render={
                          <Link href={`/admin/toko/produk/${product.id}`} />
                        }
                      >
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          <div className="mt-6">
            <Pagination
              basePath="/admin/toko/produk"
              currentPage={meta.current_page}
              lastPage={meta.last_page}
              query={{
                q: q || undefined,
                status: status || undefined,
              }}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
