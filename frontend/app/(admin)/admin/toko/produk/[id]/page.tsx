import { ChevronLeft, Trash2 } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProductForm } from "@/components/store/product-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ApiError, apiAssetUrl, apiFetch } from "@/lib/api";
import { hapusProdukAction } from "@/lib/store-actions";
import { fetchStoreCategories } from "@/lib/store";
import type { StoreCategory, StoreProduct } from "@/lib/types";

export const metadata = { title: "Ubah Produk Toko" };

type SearchParams = Record<string, string | string[] | undefined>;

function satu(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function UbahProdukPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const pesan = satu(query.pesan);
  const galat = satu(query.galat);

  let product: StoreProduct;
  let categories: StoreCategory[] = [];

  try {
    [product, categories] = await Promise.all([
      apiFetch<StoreProduct>(`/api/v1/admin/store/products/${id}`),
      fetchStoreCategories().catch(() => []),
    ]);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }

    throw error;
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2"
          render={<Link href="/admin/toko/produk" />}
        >
          <ChevronLeft />
          Kembali
        </Button>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl font-semibold tracking-tight">
              Ubah Produk
            </h1>
            <p className="text-sm text-muted-foreground">
              {product.title} · /toko/{product.slug}
            </p>
          </div>
          <Button
            variant="outline"
            render={<Link href={`/toko/${product.slug}`} />}
          >
            Lihat di toko
          </Button>
        </div>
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

      <ProductForm
        categories={categories}
        product={product}
        coverUrl={apiAssetUrl(product.cover_url)}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Hapus Produk</CardTitle>
          <CardDescription>
            Produk yang sudah pernah dipesan tidak dihapus permanen — hanya
            dinonaktifkan agar riwayat pesanan tetap utuh.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={hapusProdukAction}>
            <input type="hidden" name="id" value={product.id} />
            <Button type="submit" variant="destructive">
              <Trash2 />
              Hapus Produk
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
