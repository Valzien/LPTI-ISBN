import Link from "next/link";
import { redirect } from "next/navigation";

import { CheckoutForm } from "@/components/store/checkout-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getCurrentUser } from "@/lib/session";
import { fetchCart, fetchShippingZones } from "@/lib/store";
import type { StoreCart, StoreShippingZone } from "@/lib/types";

export const metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const [user, cart, zones] = await Promise.all([
    getCurrentUser(),
    fetchCart().catch((): StoreCart => ({ items: [], subtotal: 0, count: 0 })),
    fetchShippingZones().catch((): StoreShippingZone[] => []),
  ]);

  if (cart.items.length === 0) {
    redirect("/keranjang");
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="mb-6 space-y-1">
        <p className="text-xs font-medium tracking-wide text-primary uppercase">
          Checkout
        </p>
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          Selesaikan Pesanan
        </h1>
        <p className="text-sm text-muted-foreground">
          {user
            ? `Masuk sebagai ${user.name}. Data di bawah bisa diubah.`
            : "Lo checkout sebagai tamu. Akun tidak wajib, tapi simpan link pesanan setelah ini."}
        </p>
      </div>

      {zones.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Zona ongkir belum tersedia
            </CardTitle>
            <CardDescription>
              Admin toko belum mengatur tarif pengiriman. Coba lagi nanti atau
              hubungi Unpam Press.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" render={<Link href="/keranjang" />}>
              Kembali ke keranjang
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {!user ? (
            <Alert className="mb-6">
              <AlertDescription>
                Sudah punya akun?{" "}
                <Link
                  href="/login?redirect=/checkout"
                  className="font-medium underline underline-offset-4"
                >
                  Masuk
                </Link>{" "}
                supaya pesanan otomatis tersimpan di akun lo.
              </AlertDescription>
            </Alert>
          ) : null}

          <CheckoutForm
            cart={cart}
            zones={zones}
            defaults={{
              name: user?.name ?? "",
              email: user?.email ?? "",
              phone: user?.phone ?? "",
              address: user?.address ?? "",
            }}
          />
        </>
      )}
    </div>
  );
}
