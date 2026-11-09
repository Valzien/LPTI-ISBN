"use client";

/* eslint-disable @next/next/no-img-element */
import { Save } from "lucide-react";
import { useActionState } from "react";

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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { simpanProdukAction, type StoreFormState } from "@/lib/store-actions";
import type { StoreCategory, StoreProduct } from "@/lib/types";

const initialState: StoreFormState = { ok: false, message: "" };

interface ProductFormProps {
  categories: StoreCategory[];
  product?: StoreProduct;
  /** URL absolut cover lama (dihitung di server). */
  coverUrl?: string | null;
}

/** Form tambah/ubah produk toko, termasuk unggah cover. */
export function ProductForm({
  categories,
  product,
  coverUrl,
}: ProductFormProps) {
  const [state, formAction, pending] = useActionState(
    simpanProdukAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-6">
      {product ? <input type="hidden" name="id" value={product.id} /> : null}
      {product ? (
        <input type="hidden" name="slug" value={product.slug} />
      ) : null}

      {!state.ok && state.message ? (
        <Alert variant="destructive">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Informasi Buku</CardTitle>
              <CardDescription>
                Data ini tampil di katalog toko dan snapshot pesanan.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="title">Judul</Label>
                <Input
                  id="title"
                  name="title"
                  defaultValue={product?.title}
                  required
                />
                <FieldError errors={state.fieldErrors?.title} />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="subtitle">Subjudul (opsional)</Label>
                <Input
                  id="subtitle"
                  name="subtitle"
                  defaultValue={product?.subtitle ?? ""}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="author">Penulis</Label>
                <Input
                  id="author"
                  name="author"
                  defaultValue={product?.author}
                  required
                />
                <FieldError errors={state.fieldErrors?.author} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="publisher">Penerbit</Label>
                <Input
                  id="publisher"
                  name="publisher"
                  defaultValue={product?.publisher ?? "Unpam Press"}
                  required
                />
                <FieldError errors={state.fieldErrors?.publisher} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="isbn">ISBN (opsional)</Label>
                <Input
                  id="isbn"
                  name="isbn"
                  defaultValue={product?.isbn ?? ""}
                  placeholder="978-602-xxxx-xx-x"
                />
                <FieldError errors={state.fieldErrors?.isbn} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category_id">Kategori</Label>
                <select
                  id="category_id"
                  name="category_id"
                  defaultValue={product?.category?.id ?? ""}
                  className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="">Tanpa kategori</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                <FieldError errors={state.fieldErrors?.category_id} />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="synopsis">Sinopsis</Label>
                <Textarea
                  id="synopsis"
                  name="synopsis"
                  rows={4}
                  defaultValue={product?.synopsis ?? ""}
                />
                <FieldError errors={state.fieldErrors?.synopsis} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Harga & Stok</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="price">Harga (Rp)</Label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  min={0}
                  defaultValue={product?.price ?? 0}
                  required
                />
                <FieldError errors={state.fieldErrors?.price} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stock">Stok</Label>
                <Input
                  id="stock"
                  name="stock"
                  type="number"
                  min={0}
                  defaultValue={product?.stock ?? 0}
                  required
                />
                <FieldError errors={state.fieldErrors?.stock} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="weight_grams">Berat (gram)</Label>
                <Input
                  id="weight_grams"
                  name="weight_grams"
                  type="number"
                  min={1}
                  defaultValue={product?.weight_grams ?? 300}
                  required
                />
                <FieldError errors={state.fieldErrors?.weight_grams} />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Cover</CardTitle>
              <CardDescription>
                JPG/PNG/WebP, maksimal 4 MB. Rasio ideal 3:4.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {coverUrl ? (
                <img
                  src={coverUrl}
                  alt="Cover saat ini"
                  className="aspect-[3/4] w-full rounded-lg object-cover ring-1 ring-foreground/10"
                />
              ) : (
                <div className="flex aspect-[3/4] items-center justify-center rounded-lg bg-muted text-xs text-muted-foreground">
                  Belum ada cover
                </div>
              )}
              <Input id="cover" name="cover" type="file" accept="image/*" />
              <FieldError errors={state.fieldErrors?.cover} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Publikasi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <label className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  name="is_active"
                  value="1"
                  defaultChecked={product?.is_active ?? true}
                  className="mt-0.5"
                />
                <span>
                  Aktif & tampil di toko
                  <span className="block text-xs text-muted-foreground">
                    Produk aktif otomatis mendapat tanggal terbit.
                  </span>
                </span>
              </label>
              <label className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  name="is_featured"
                  value="1"
                  defaultChecked={product?.is_featured ?? false}
                  className="mt-0.5"
                />
                <span>Jadikan produk unggulan di beranda</span>
              </label>
            </CardContent>
          </Card>

          <Button type="submit" className="w-full" disabled={pending}>
            <Save />
            {pending ? "Menyimpan..." : "Simpan Produk"}
          </Button>
        </div>
      </div>
    </form>
  );
}

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors || errors.length === 0) {
    return null;
  }

  return (
    <>
      {errors.map((error) => (
        <p key={error} className="text-xs text-destructive">
          {error}
        </p>
      ))}
    </>
  );
}
