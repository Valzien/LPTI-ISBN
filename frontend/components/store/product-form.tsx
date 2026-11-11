"use client";

/* eslint-disable @next/next/no-img-element */
import { Save } from "lucide-react";
import { useActionState } from "react";

import { ADMIN_SELECT_CLASS, Panel } from "@/components/admin/admin-ui";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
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

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_18rem]">
        <div className="space-y-6">
          <Panel
            title="Informasi buku"
            description="Data ini tampil di katalog toko dan snapshot pesanan."
          >
            <div className="grid gap-4 sm:grid-cols-2">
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
                  className="font-mono"
                />
                <FieldError errors={state.fieldErrors?.isbn} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category_id">Kategori</Label>
                <select
                  id="category_id"
                  name="category_id"
                  defaultValue={product?.category?.id ?? ""}
                  className={ADMIN_SELECT_CLASS}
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
            </div>
          </Panel>

          <Panel title="Harga & stok">
            <div className="grid gap-4 sm:grid-cols-3">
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
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel
            title="Cover"
            description="JPG/PNG/WebP, maksimal 4 MB. Rasio ideal 3:4."
          >
            <div className="space-y-3">
              {coverUrl ? (
                <img
                  src={coverUrl}
                  alt="Cover saat ini"
                  className="aspect-[3/4] w-full border border-border object-cover"
                />
              ) : (
                <div className="press-grid flex aspect-[3/4] items-center justify-center border border-border bg-paper font-mono text-[0.6875rem] tracking-[0.1em] text-muted-foreground uppercase">
                  Belum ada cover
                </div>
              )}
              <Input id="cover" name="cover" type="file" accept="image/*" />
              <FieldError errors={state.fieldErrors?.cover} />
            </div>
          </Panel>

          <Panel title="Publikasi">
            <div className="space-y-3">
              <label className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  name="is_active"
                  value="1"
                  defaultChecked={product?.is_active ?? true}
                  className="mt-0.5 size-4 border border-input accent-primary"
                />
                <span>
                  Aktif & tampil di toko
                  <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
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
                  className="mt-0.5 size-4 border border-input accent-primary"
                />
                <span>Jadikan produk unggulan di beranda</span>
              </label>
            </div>
          </Panel>

          <Button type="submit" className="w-full" disabled={pending}>
            <Save />
            {pending ? "Menyimpan..." : "Simpan produk"}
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
