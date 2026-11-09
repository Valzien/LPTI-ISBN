import { ChevronLeft } from "lucide-react";
import Link from "next/link";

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
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Tambah Produk
        </h1>
        <p className="text-sm text-muted-foreground">
          Produk yang aktif langsung tampil di katalog toko.
        </p>
      </div>

      {galat ? (
        <Alert>
          <AlertDescription>{galat}</AlertDescription>
        </Alert>
      ) : null}

      <ProductForm categories={categories} />
    </div>
  );
}
