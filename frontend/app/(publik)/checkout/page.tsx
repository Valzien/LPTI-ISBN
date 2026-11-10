import Link from "next/link";
import { redirect } from "next/navigation";

import { CheckoutForm } from "@/components/store/checkout-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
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
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-5">
        <div>
          <h1 className="font-heading text-3xl leading-tight font-semibold tracking-[-0.03em] sm:text-4xl">
            Selesaikan Pesanan
          </h1>
          <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-muted-foreground">
            {user
              ? `Masuk sebagai ${user.name}. Data di bawah bisa diubah.`
              : "Kamu checkout sebagai tamu. Akun tidak wajib, tapi simpan tautan pesanan setelah ini."}
          </p>
        </div>
        <p className="font-mono text-[0.6875rem] tracking-[0.12em] text-muted-foreground uppercase">
          Lembar 01 · Checkout
        </p>
      </div>

      {zones.length === 0 ? (
        <div className="mt-6 border border-dashed border-border bg-sheet p-6 sm:p-8">
          <p className="font-heading text-xl font-semibold">
            Zona ongkir belum tersedia.
          </p>
          <p className="mt-2 max-w-[55ch] text-sm leading-relaxed text-muted-foreground">
            Admin toko belum mengatur tarif pengiriman. Coba lagi nanti atau
            kembali ke keranjang.
          </p>
          <Button
            variant="outline"
            size="cta"
            className="mt-5"
            render={<Link href="/keranjang" />}
          >
            Kembali ke keranjang
          </Button>
        </div>
      ) : (
        <>
          {!user ? (
            <Alert className="my-6">
              <AlertDescription>
                Sudah punya akun?{" "}
                <Link
                  href="/login?redirect=/checkout"
                  className="font-medium underline underline-offset-4"
                >
                  Masuk
                </Link>{" "}
                supaya pesanan otomatis tersimpan di akunmu.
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
