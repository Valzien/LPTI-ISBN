import { ChevronLeft, Trash2 } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AdminPageHeader, Panel } from "@/components/admin/admin-ui";
import { ProductForm } from "@/components/store/product-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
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
      <AdminPageHeader
        title="Ubah Produk"
        description={`${product.title} · /toko/buku/${product.slug}`}
        meta="Studio Toko · Produk"
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              render={<Link href="/admin/toko/produk" />}
            >
              <ChevronLeft />
              Kembali
            </Button>
            <Button
              variant="outline"
              render={<Link href={`/toko/buku/${product.slug}`} />}
            >
              Lihat di toko
            </Button>
          </>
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

      <ProductForm
        categories={categories}
        product={product}
        coverUrl={apiAssetUrl(product.cover_url)}
      />

      <Panel
        title="Hapus produk"
        description="Produk yang sudah pernah dipesan tidak dihapus permanen — hanya dinonaktifkan agar riwayat pesanan tetap utuh."
      >
        <form action={hapusProdukAction}>
          <input type="hidden" name="id" value={product.id} />
          <Button type="submit" variant="destructive">
            <Trash2 />
            Hapus produk
          </Button>
        </form>
      </Panel>
    </div>
  );
}
