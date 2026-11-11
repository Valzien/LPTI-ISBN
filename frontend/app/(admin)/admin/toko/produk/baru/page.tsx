import { ChevronLeft } from "lucide-react";
import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/admin-ui";
import { ProductForm } from "@/components/store/product-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { fetchStoreCategories } from "@/lib/store";
import type { StoreCategory } from "@/lib/types";

export const metadata = { title: "Tambah Produk Toko" };

export default async function TambahProdukPage() {
  let categories: StoreCategory[] = [];
  let galat: string | null = null;

  try {
    categories = await fetchStoreCategories();
  } catch {
    galat = "Kategori belum bisa dimuat; produk tetap bisa disimpan tanpa kategori.";
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Tambah Produk"
        description="Produk yang aktif langsung tampil di katalog toko."
        meta="Studio Toko · Produk"
        actions={
          <Button
            variant="outline"
            size="sm"
            render={<Link href="/admin/toko/produk" />}
          >
            <ChevronLeft />
            Kembali
          </Button>
        }
      />

      {galat ? (
        <Alert>
          <AlertDescription>{galat}</AlertDescription>
        </Alert>
      ) : null}

      <ProductForm categories={categories} />
    </div>
  );
}
