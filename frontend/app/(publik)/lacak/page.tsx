import { Search } from "lucide-react";
import Link from "next/link";

import { TrackOrderForm } from "@/components/store/track-order-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata = { title: "Lacak Pesanan" };

export default function LacakPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10">
      <div className="mb-8 space-y-2">
        <p className="text-xs font-medium tracking-wide text-primary uppercase">
          Lacak Pesanan
        </p>
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          Cek Status Pesanan
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Tamu bisa melacak pesanan pakai nomor pesanan + email/nomor HP yang
          dipakai saat checkout. Hasil pelacakan membuka halaman pesanan
          lengkap.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Search className="size-4" />
            Data Pesanan
          </CardTitle>
          <CardDescription>
            Nomor pesanan ada di halaman setelah checkout (format
            UP-YYYYMMDD-XXXX).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TrackOrderForm />
        </CardContent>
      </Card>

      <p className="mt-6 text-sm text-muted-foreground">
        Punya akun?{" "}
        <Link
          href="/akun/pesanan"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Lihat semua pesanan lo
        </Link>{" "}
        tanpa perlu token.
      </p>
    </div>
  );
}
