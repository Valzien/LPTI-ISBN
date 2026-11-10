"use client";

import { ShoppingBag } from "lucide-react";
import { useActionState, useState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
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
  // Jangan pilih zona pertama secara diam-diam: alamat bisa berada di zona lain.
  const [zoneId, setZoneId] = useState("");

  const zone = zones.find((item) => String(item.id) === zoneId);
  const gratis =
    zone?.free_min_total !== null &&
    zone?.free_min_total !== undefined &&
    cart.subtotal >= zone.free_min_total;
  const shipping = zone ? (gratis ? 0 : zone.cost) : 0;
  const total = cart.subtotal + shipping;

  return (
    <form action={formAction} className="grid gap-8 lg:grid-cols-[1fr_21rem]">
      <div className="space-y-8">
        {!state.ok && state.message ? (
          <Alert variant="destructive">
            <AlertDescription>{state.message}</AlertDescription>
          </Alert>
        ) : null}

        <section className="border-b border-border pb-6">
          <h2 className="font-heading text-xl font-semibold">Data Pemesan</h2>
          <p className="mt-1 max-w-[58ch] text-sm leading-relaxed text-muted-foreground">
            Kami akan menghubungi lewat email atau WhatsApp ini kalau ada
            kendala dengan pesanan.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="contact_name">Nama Lengkap</Label>
              <Input
                id="contact_name"
                name="contact_name"
                autoComplete="name"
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
                autoComplete="tel"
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
                autoComplete="email"
                defaultValue={defaults.email}
                required
              />
              <FieldError errors={state.fieldErrors?.contact_email} />
            </div>
          </div>
        </section>

        <section className="border-b border-border pb-6">
          <h2 className="font-heading text-xl font-semibold">
            Alamat Pengiriman
          </h2>
          <p className="mt-1 max-w-[58ch] text-sm leading-relaxed text-muted-foreground">
            Boleh berbeda dari data pemesan kalau bukunya dikirim ke orang lain.
            Ongkir dihitung flat per zona oleh admin toko.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="shipping_name">Nama Penerima</Label>
              <Input
                id="shipping_name"
                name="shipping_name"
                autoComplete="name"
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
                autoComplete="tel"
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
                autoComplete="street-address"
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
                autoComplete="address-level2"
                required
              />
              <FieldError errors={state.fieldErrors?.shipping_city} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shipping_province">Provinsi</Label>
              <Input
                id="shipping_province"
                name="shipping_province"
                autoComplete="address-level1"
                required
              />
              <FieldError errors={state.fieldErrors?.shipping_province} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="shipping_postal_code">Kode Pos</Label>
              <Input
                id="shipping_postal_code"
                name="shipping_postal_code"
                autoComplete="postal-code"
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
                aria-describedby="zone-note"
                className="h-10 w-full rounded-sm border border-input bg-card px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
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
          </div>

          <p
            id="zone-note"
            className="mt-3 text-xs leading-relaxed text-muted-foreground"
          >
            Ongkir dihitung ulang di server setelah kamu memilih zona.
          </p>
        </section>

        <p className="max-w-[68ch] text-xs leading-relaxed text-muted-foreground">
          Setelah pesanan dibuat, kamu akan mendapat nomor pesanan dan
          instruksi transfer manual. Simpan tautan pesanan untuk mengunggah
          bukti dan mengecek status.
        </p>
      </div>

      <aside className="h-fit border border-border bg-sheet p-5 lg:sticky lg:top-28">
        <h2 className="font-heading text-xl font-semibold">Ringkasan Pesanan</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {cart.count} buku dalam keranjang
        </p>

        <ul className="mt-4 space-y-2 border-t border-border pt-4">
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
              <span className="shrink-0 font-mono text-xs tabular-nums">
                {formatRupiah(item.subtotal)}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-4 space-y-1.5 border-t border-border pt-4 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-mono text-xs tabular-nums">
              {formatRupiah(cart.subtotal)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Ongkir</span>
            <span className="font-mono text-xs tabular-nums">
              {zone ? formatRupiah(shipping) : "Pilih zona"}
            </span>
          </div>
          <div
            className="flex justify-between border-t border-border pt-2 text-base font-semibold"
            aria-live="polite"
          >
            <span>Total</span>
            <span className="font-mono tabular-nums">
              {zone ? formatRupiah(total) : "—"}
            </span>
          </div>
        </div>

        <Button
          type="submit"
          size="cta"
          className="mt-5 w-full"
          disabled={pending}
        >
          <ShoppingBag />
          {pending ? "Memproses..." : "Buat Pesanan"}
        </Button>

        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          Pembayaran lewat transfer manual. Admin akan memverifikasi bukti
          transfer sebelum pesanan diproses.
        </p>
      </aside>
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
        <p key={error} className="text-xs text-destructive" role="alert">
          {error}
        </p>
      ))}
    </>
  );
}
