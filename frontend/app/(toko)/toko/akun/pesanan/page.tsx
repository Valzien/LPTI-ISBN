import { ShoppingBag } from "lucide-react";
import Link from "next/link";

import { OrderStatusBadge } from "@/components/store/order-status-badge";
import { Pagination } from "@/components/store/pagination";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatRupiah, formatWaktu } from "@/lib/format";
import { fetchMyStoreOrders } from "@/lib/store";
import type { ApiMeta, StoreOrder } from "@/lib/types";

export const metadata = { title: "Pesanan Saya" };

type SearchParams = Record<string, string | string[] | undefined>;

export default async function PesananSayaPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);

  let orders: StoreOrder[] = [];
  let meta: ApiMeta = {
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  };
  let galat: string | null = null;

  try {
    const hasil = await fetchMyStoreOrders(page);

    orders = hasil.data;
    meta = hasil.meta;
  } catch {
    galat = "Riwayat pesanan belum bisa dimuat. Coba muat ulang sebentar.";
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-10 sm:py-12">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">
            Pesanan saya
          </h1>
          <p className="text-sm text-muted-foreground">
            Semua pesanan toko yang dibuat dengan akun ini.
          </p>
        </div>
        <Button render={<Link href="/toko" />}>
          <ShoppingBag />
          Belanja lagi
        </Button>
      </div>

      {galat ? (
        <Alert variant="destructive">
          <AlertDescription>{galat}</AlertDescription>
        </Alert>
      ) : null}

      {orders.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Belum ada pesanan</CardTitle>
            <CardDescription>
              Pesanan yang dibuat saat login akan muncul di sini.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" render={<Link href="/toko" />}>
              Lihat katalog
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Card key={order.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/toko/pesanan/${order.order_number}`}
                      className="font-medium hover:underline"
                    >
                      {order.order_number}
                    </Link>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {formatWaktu(order.created_at)} ·{" "}
                    {(order.items ?? []).length} item
                  </p>
                  <p className="text-sm font-semibold">
                    {formatRupiah(order.total)}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  render={<Link href={`/toko/pesanan/${order.order_number}`} />}
                >
                  Detail
                </Button>
              </CardContent>
            </Card>
          ))}

          <Pagination
            basePath="/toko/akun/pesanan"
            currentPage={meta.current_page}
            lastPage={meta.last_page}
          />
        </div>
      )}
    </div>
  );
}
