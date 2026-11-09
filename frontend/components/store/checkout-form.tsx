"use client";

import { ShoppingBag } from "lucide-react";
import { useState } from "react";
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
import { formatRupiah } from "@/lib/format";
import { checkoutAction, type StoreFormState } from "@/lib/store-actions";
import type { StoreCart, StoreShippingZone } from "@/lib/types";

const initialState: StoreFormState = { ok: false, message: "" };

interface CheckoutFormProps {
  cart: StoreCart;
  zones: StoreShippingZone[];
  defaults: {
    name: string;
    email: string;
    phone: string;
    address: string;
  };
}

/**
 * Form checkout tamu/akun. Ongkir dihitung ulang di server saat pesanan
 * dibuat; angka di ringkasan hanya perkiraan berdasarkan zona yang dipilih.
 */
export function CheckoutForm({ cart, zones, defaults }: CheckoutFormProps) {
  const [state, formAction, pending] = useActionState(
    checkoutAction,
    initialState,
  );
  const [zoneId, setZoneId] = useState(() => String(zones[0]?.id ?? ""));

  const zone = zones.find((item) => String(item.id) === zoneId);
  const gratis =
    zone?.free_min_total !== null &&
    zone?.free_min_total !== undefined &&
    cart.subtotal >= zone.free_min_total;
  const shipping = zone ? (gratis ? 0 : zone.cost) : 0;
  const total = cart.subtotal + shipping;

  return (
    <form action={formAction} className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-6">
        {!state.ok && state.message ? (
          <Alert variant="destructive">
            <AlertDescription>{state.message}</AlertDescription>
          </Alert>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Data Pemesan</CardTitle>
            <CardDescription>
              Kami akan menghubungi lewat email/WhatsApp ini kalau ada kendala.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="contact_name">Nama Lengkap</Label>
              <Input
                id="contact_name"
                name="contact_name"
                defaultValue={defaults.name}
                required
              />
              <FieldError errors={state.fieldErrors?.contact_name} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact_phone">Nomor HP / WhatsApp</Label>
              <Input
                id="contact_phone"
                name="contact_phone"
                type="tel"
                defaultValue={defaults.phone}
                placeholder="08xxxxxxxxxx"
                required
              />
              <FieldError errors={state.fieldErrors?.contact_phone} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="contact_email">Email</Label>
              <Input
                id="contact_email"
                name="contact_email"
                type="email"
                defaultValue={defaults.email}
                required
              />
              <FieldError errors={state.fieldErrors?.contact_email} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Alamat Pengiriman</CardTitle>
            <CardDescription>
              Ongkir dihitung flat per zona oleh admin toko.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="shipping_name">Nama Penerima</Label>
              <Input
                id="shipping_name"
                name="shipping_name"
                defaultValue={defaults.name}
                required
              />
              <FieldError errors={state.fieldErrors?.shipping_name} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shipping_phone">HP Penerima</Label>
              <Input
                id="shipping_phone"
                name="shipping_phone"
                type="tel"
                defaultValue={defaults.phone}
                required
              />
              <FieldError errors={state.fieldErrors?.shipping_phone} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="shipping_address">Alamat Lengkap</Label>
              <Textarea
                id="shipping_address"
                name="shipping_address"
                rows={3}
                defaultValue={defaults.address}
                placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan"
                required
              />
              <FieldError errors={state.fieldErrors?.shipping_address} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shipping_city">Kota/Kabupaten</Label>
              <Input
                id="shipping_city"
                name="shipping_city"
                required
              />
              <FieldError errors={state.fieldErrors?.shipping_city} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shipping_province">Provinsi</Label>
              <Input
                id="shipping_province"
                name="shipping_province"
                required
              />
              <FieldError errors={state.fieldErrors?.shipping_province} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shipping_postal_code">Kode Pos</Label>
              <Input
                id="shipping_postal_code"
                name="shipping_postal_code"
                inputMode="numeric"
                maxLength={10}
              />
              <FieldError errors={state.fieldErrors?.shipping_postal_code} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shipping_zone_id">Zona Ongkir</Label>
              <select
                id="shipping_zone_id"
                name="shipping_zone_id"
                value={zoneId}
                onChange={(event) => setZoneId(event.target.value)}
                className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                required
              >
                <option value="" disabled>
                  Pilih zona
                </option>
                {zones.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} — {formatRupiah(item.cost)}
                    {item.free_min_total !== null
                      ? ` (gratis ≥ ${formatRupiah(item.free_min_total)})`
                      : ""}
                  </option>
                ))}
              </select>
              <FieldError errors={state.fieldErrors?.shipping_zone_id} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="notes">Catatan (opsional)</Label>
              <Textarea
                id="notes"
                name="notes"
                rows={2}
                placeholder="Mis. tolong dibungkus rapi"
              />
              <FieldError errors={state.fieldErrors?.notes} />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="h-fit lg:sticky lg:top-20">
        <CardHeader>
          <CardTitle className="text-base">Ringkasan Pesanan</CardTitle>
          <CardDescription>{cart.count} buku dalam keranjang</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <ul className="space-y-2">
            {cart.items.map((item) => (
              <li
                key={item.id}
                className="flex items-start justify-between gap-3 text-sm"
              >
                <span className="line-clamp-2">
                  {item.product.title}
                  <span className="text-muted-foreground">
                    {" "}
                    × {item.quantity}
                  </span>
                </span>
                <span className="shrink-0">
                  {formatRupiah(item.subtotal)}
                </span>
              </li>
            ))}
          </ul>

          <div className="space-y-1 border-t pt-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatRupiah(cart.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Ongkir</span>
              <span>{zone ? formatRupiah(shipping) : "Pilih zona"}</span>
            </div>
            <div className="flex justify-between border-t pt-2 text-base font-semibold">
              <span>Total</span>
              <span>{formatRupiah(total)}</span>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={pending}>
            <ShoppingBag />
            {pending ? "Memproses..." : "Buat Pesanan"}
          </Button>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Setelah pesanan dibuat, lo akan dapat nomor pesanan + instruksi
            transfer manual. Simpan link pesanan untuk cek status.
          </p>
        </CardContent>
      </Card>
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
