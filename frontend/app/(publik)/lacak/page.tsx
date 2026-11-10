import Link from "next/link";

import { TrackOrderForm } from "@/components/store/track-order-form";

export const metadata = { title: "Lacak Pesanan" };

export default function LacakPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:py-12">
      <div className="border-b border-border pb-5">
        <h1 className="font-heading text-3xl leading-tight font-semibold tracking-[-0.03em] sm:text-4xl">
          Lacak Pesanan
        </h1>
        <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-muted-foreground">
          Tamu bisa melacak pesanan pakai nomor pesanan + email/nomor HP yang
          dipakai saat checkout. Hasil pelacakan membuka halaman pesanan
          lengkap.
        </p>
      </div>

      <section className="mt-6 border border-border bg-sheet p-5 sm:p-6">
        <h2 className="font-heading text-xl font-semibold">Data Pesanan</h2>
        <p className="mt-1 max-w-[58ch] text-sm leading-relaxed text-muted-foreground">
          Nomor pesanan tampil di halaman setelah checkout, dengan format
          UP-YYYYMMDD-XXXX.
        </p>
        <div className="mt-5">
          <TrackOrderForm />
        </div>
      </section>

      <p className="mt-6 text-sm text-muted-foreground">
        Punya akun?{" "}
        <Link
          href="/akun/pesanan"
          className="font-semibold text-press-blue underline-offset-4 hover:underline"
        >
          Lihat semua pesananmu
        </Link>{" "}
        tanpa perlu token.
      </p>
    </div>
  );
}
