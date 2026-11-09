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
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiFetchWithMeta } from "@/lib/api";
import { formatRupiah, formatWaktu } from "@/lib/format";
import type { ApiMeta, OrderStatus, StoreOrder } from "@/lib/types";

export const metadata = { title: "Pesanan Toko" };

type SearchParams = Record<string, string | string[] | undefined>;

function satu(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

const STATUS_OPTIONS: { value: "" | OrderStatus; label: string }[] = [
  { value: "", label: "Semua status" },
  { value: "pending_payment", label: "Menunggu pembayaran" },
  { value: "awaiting_confirmation", label: "Menunggu verifikasi" },
  { value: "paid", label: "Dibayar" },
  { value: "processing", label: "Diproses" },
  { value: "shipped", label: "Dikirim" },
  { value: "completed", label: "Selesai" },
  { value: "cancelled", label: "Dibatalkan" },
  { value: "expired", label: "Kedaluwarsa" },
];

export default async function AdminPesananTokoPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const q = satu(params.q);
  const status = satu(params.status);
  const from = satu(params.from);
  const to = satu(params.to);
  const page = Math.max(1, Number(satu(params.page)) || 1);
  const pesan = satu(params.pesan);
  const galat = satu(params.galat);

  const query = new URLSearchParams({ page: String(page), per_page: "15" });

  if (q) query.set("q", q);
  if (status) query.set("status", status);
  if (from) query.set("from", from);
  if (to) query.set("to", to);

  let orders: StoreOrder[] = [];
  let meta: ApiMeta = {
    current_page: 1,
    last_page: 1,
    per_page: 15,
    total: 0,
  };
  let error: string | null = null;

  try {
    const hasil = await apiFetchWithMeta<StoreOrder[]>(
      `/api/v1/admin/store/orders?${query.toString()}`,
    );

    orders = hasil.data;
    meta = hasil.meta;
  } catch {
    error = "Daftar pesanan belum bisa dimuat.";
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Pesanan Toko
        </h1>
        <p className="text-sm text-muted-foreground">
          Verifikasi pembayaran, proses, kirim, dan selesaikan pesanan.
        </p>
      </div>

      {pesan ? (
        <Alert>
          <AlertDescription>{pesan}</AlertDescription>
        </Alert>
      ) : null}
      {galat ? (
        <Alert variant="destructive">
          <AlertDescription>{galat}</AlertDescription>
        </Alert>
      ) : null}
      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <Card>
        <CardContent className="pt-4">
          <form
            action="/admin/toko/pesanan"
            method="get"
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6"
          >
            <Input
              name="q"
              defaultValue={q}
              placeholder="Nomor, nama, email, HP"
              className="lg:col-span-2"
            />
            <select
              name="status"
              defaultValue={status}
              aria-label="Filter status"
              className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <Input
              name="from"
              type="date"
              defaultValue={from}
              aria-label="Dari tanggal"
            />
            <Input
              name="to"
              type="date"
              defaultValue={to}
              aria-label="Sampai tanggal"
            />
            <div className="flex gap-2">
              <Button type="submit">Terapkan</Button>
              <Button
                variant="outline"
                render={<Link href="/admin/toko/pesanan" />}
              >
                Reset
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Daftar Pesanan</CardTitle>
          <CardDescription>{meta.total} pesanan.</CardDescription>
        </CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Belum ada pesanan yang cocok.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nomor</TableHead>
                  <TableHead>Pembeli</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>
                      <Link
                        href={`/admin/toko/pesanan/${order.id}`}
                        className="font-medium hover:underline"
                      >
                        {order.order_number}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {formatWaktu(order.created_at)}
                      </p>
                    </TableCell>
                    <TableCell>
                      <p>{order.contact.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {order.contact.email}
                      </p>
                    </TableCell>
                    <TableCell>
                      <OrderStatusBadge status={order.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      {formatRupiah(order.total)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        render={
                          <Link href={`/admin/toko/pesanan/${order.id}`} />
                        }
                      >
                        Buka
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          <div className="mt-6">
            <Pagination
              basePath="/admin/toko/pesanan"
              currentPage={meta.current_page}
              lastPage={meta.last_page}
              query={{
                q: q || undefined,
                status: status || undefined,
                from: from || undefined,
                to: to || undefined,
              }}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
