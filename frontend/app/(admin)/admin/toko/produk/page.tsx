import { Plus } from "lucide-react";
import Link from "next/link";

import {
  ADMIN_SELECT_CLASS,
  AdminEmptyState,
  AdminPageHeader,
  Panel,
} from "@/components/admin/admin-ui";
import { Pagination } from "@/components/store/pagination";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FilterForm } from "@/components/ui/filter-form";
import { FilterSearch } from "@/components/ui/filter-search";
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
      <AdminPageHeader
        title="Produk Toko"
        description="Kelola katalog, harga, stok, dan cover buku Unpam Press."
        meta={`${meta.total} produk · halaman ${meta.current_page} dari ${meta.last_page}`}
        actions={
          <Button render={<Link href="/admin/toko/produk/baru" />}>
            <Plus />
            Tambah produk
          </Button>
        }
      />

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

      <Panel title="Filter produk" bodyClassName="p-3 sm:p-4">
        <FilterForm
          action="/admin/toko/produk"
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_12rem_auto] lg:items-end"
        >
          <FilterSearch
            name="q"
            defaultValue={q}
            label="Cari produk"
            placeholder="Cari judul, penulis, atau ISBN"
            className="sm:col-span-2 lg:col-span-1"
          />
          <select
            name="status"
            defaultValue={status}
            aria-label="Filter status"
            className={ADMIN_SELECT_CLASS}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <Button type="submit">Terapkan</Button>
            <Button
              variant="outline"
              render={<Link href="/admin/toko/produk" />}
            >
              Reset
            </Button>
          </div>
        </FilterForm>
      </Panel>

      <Panel
        title="Daftar produk"
        description={`${meta.total} produk terdaftar.`}
        bodyClassName="p-0"
      >
        {products.length === 0 ? (
          <div className="p-4">
            <AdminEmptyState
              title="Belum ada produk yang cocok."
              description="Ubah kata kunci atau filter status, atau tambahkan produk baru."
            />
          </div>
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
                    <TableCell className="text-right font-mono text-xs tabular-nums">
                      {formatRupiah(product.price)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums">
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

        <div className="border-t border-border px-4 py-3">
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
      </Panel>
    </div>
  );
}
