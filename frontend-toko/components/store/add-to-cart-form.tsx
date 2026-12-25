"use client";

import { CheckCircle2, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  tambahKeKeranjangAction,
  type StoreFormState,
} from "@/lib/store-actions";

const initialState: StoreFormState = { ok: false, message: "" };

interface AddToCartFormProps {
  productId: number;
  stock: number;
}

/** Form tambah ke keranjang (tamu maupun login). */
export function AddToCartForm({ productId, stock }: AddToCartFormProps) {
  const [state, formAction, pending] = useActionState(
    tambahKeKeranjangAction,
    initialState,
  );

  if (stock < 1) {
    return (
      <Alert>
        <AlertDescription>
          Stok buku ini sedang habis. Coba cek lagi nanti.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="store_product_id" value={productId} />

      <div className="flex flex-wrap items-end gap-3">
        <div className="w-24 space-y-2">
          <Label htmlFor="quantity">Jumlah</Label>
          <Input
            id="quantity"
            name="quantity"
            type="number"
            min={1}
            max={stock}
            defaultValue={1}
            className="h-11"
            required
          />
        </div>
        <Button
          type="submit"
          size="cta"
          disabled={pending}
          className="min-w-52 flex-1 sm:flex-none"
        >
          <ShoppingCart />
          {pending ? "Menambahkan..." : "Tambah ke Keranjang"}
        </Button>
      </div>

      {state.message ? (
        <Alert variant={state.ok ? "default" : "destructive"}>
          <AlertDescription>
            {state.ok ? (
              <span className="inline-flex flex-wrap items-center gap-2">
                <CheckCircle2 className="size-4" />
                {state.message}
                <Link
                  href="/toko/keranjang"
                  className="font-medium underline underline-offset-4"
                >
                  Lihat keranjang
                </Link>
              </span>
            ) : (
              state.message
            )}
          </AlertDescription>
        </Alert>
      ) : null}
    </form>
  );
}
