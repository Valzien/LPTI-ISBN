import { Download, TrendingUp } from "lucide-react";
import Link from "next/link";

import { OrderStatusBadge } from "@/components/store/order-status-badge";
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
import { apiFetch } from "@/lib/api";
import { formatRupiah, formatTanggalPendek } from "@/lib/format";
import type { OrderStatus, StoreSalesReport } from "@/lib/types";

export const metadata = { title: "Laporan Toko" };

type SearchParams = Record<string, string | string[] | undefined>;

function satu(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending_payment: "Menunggu Pembayaran",
  awaiting_confirmation: "Menunggu Verifikasi",
  paid: "Dibayar",
  processing: "Diproses",
  shipped: "Dikirim",
  completed: "Selesai",
  cancelled: "Dibatalkan",
  expired: "Kedaluwarsa",
};

export default async function AdminLaporanTokoPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const from = satu(params.from);
  const to = satu(params.to);

  const query = new URLSearchParams();

  if (from) query.set("from", from);
  if (to) query.set("to", to);

  let report: StoreSalesReport | null = null;
  let galat: string | null = null;

  try {
    report = await apiFetch<StoreSalesReport>(
      `/api/v1/admin/store/reports/sales${query.toString() ? `?${query.toString()}` : ""}`,
    );
  } catch {
    galat = "Laporan penjualan belum bisa dimuat.";
  }

  const csvHref = `/api/admin/reports/store-sales-csv${
    query.toString() ? `?${query.toString()}` : ""
  }`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            Laporan Toko
          </h1>
          <p className="text-sm text-muted-foreground">
            Ringkasan penjualan, produk terlaris, dan ekspor CSV.
          </p>
        </div>
        <Button variant="outline" render={<a href={csvHref} />}>
          <Download />
          Unduh CSV
        </Button>
      </div>

      <Card>
        <CardContent className="pt-4">
          <form
            action="/admin/toko/laporan"
            method="get"
            className="grid gap-3 sm:grid-cols-[1fr_1fr_auto_auto]"
          >
            <div className="space-y-1.5">
              <label htmlFor="from" className="text-xs text-muted-foreground">
                Dari tanggal
              </label>
              <Input id="from" name="from" type="date" defaultValue={from} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="to" className="text-xs text-muted-foreground">
                Sampai tanggal
              </label>
              <Input id="to" name="to" type="date" defaultValue={to} />
            </div>
            <div className="flex items-end">
              <Button type="submit">Terapkan</Button>
            </div>
            <div className="flex items-end">
              <Button
                variant="outline"
                render={<Link href="/admin/toko/laporan" />}
              >
                Reset
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {galat ? (
        <Alert variant="destructive">
          <AlertDescription>{galat}</AlertDescription>
        </Alert>
      ) : null}

      {report ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="space-y-1 pt-4">
                <p className="text-xs text-muted-foreground">Pendapatan</p>
                <p className="text-2xl font-semibold">
                  {formatRupiah(report.summary.revenue)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatTanggalPendek(report.range.from)} —{" "}
                  {formatTanggalPendek(report.range.to)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="space-y-1 pt-4">
                <p className="text-xs text-muted-foreground">
                  Pesanan dibayar
                </p>
                <p className="text-2xl font-semibold">
                  {report.summary.paid_orders}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="space-y-1 pt-4">
                <p className="text-xs text-muted-foreground">Buku terjual</p>
                <p className="text-2xl font-semibold">
                  {report.summary.items_sold}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="space-y-1 pt-4">
                <p className="text-xs text-muted-foreground">
                  Rata-rata pesanan
                </p>
                <p className="text-2xl font-semibold">
                  {formatRupiah(report.summary.average_order)}
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <TrendingUp className="size-4" />
                  Produk Terlaris
                </CardTitle>
                <CardDescription>
                  Berdasarkan jumlah buku terjual pada periode ini.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {report.top_products.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Belum ada penjualan pada periode ini.
                  </p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Judul</TableHead>
                        <TableHead className="text-right">Terjual</TableHead>
                        <TableHead className="text-right">Omzet</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {report.top_products.map((product) => (
                        <TableRow key={product.title}>
                          <TableCell className="max-w-56">
                            <span className="line-clamp-2">
                              {product.title}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            {product.quantity}
                          </TableCell>
                          <TableCell className="text-right">
                            {formatRupiah(product.revenue)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Pesanan per Status</CardTitle>
                <CardDescription>
                  Semua pesanan yang dibuat pada periode ini.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {Object.keys(report.status_counts).length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Tidak ada pesanan.
                  </p>
                ) : (
                  <ul className="space-y-2 text-sm">
                    {Object.entries(report.status_counts).map(
                      ([status, total]) => (
                        <li
                          key={status}
                          className="flex items-center justify-between gap-2"
                        >
                          <OrderStatusBadge status={status as OrderStatus} />
                          <span className="font-medium">{total}</span>
                        </li>
                      ),
                    )}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Rekap Harian (Pesanan Dibayar)
              </CardTitle>
              <CardDescription>
                Hanya pesanan berstatus dibayar/diproses/dikirim/selesai.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {report.daily.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Belum ada data harian.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tanggal</TableHead>
                      <TableHead className="text-right">Pesanan</TableHead>
                      <TableHead className="text-right">Pendapatan</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.daily.map((row) => (
                      <TableRow key={row.date}>
                        <TableCell>{formatTanggalPendek(row.date)}</TableCell>
                        <TableCell className="text-right">
                          {row.orders}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatRupiah(row.revenue)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <p className="text-xs text-muted-foreground">
            Status tersedia:{" "}
            {Object.entries(STATUS_LABEL)
              .map(([, label]) => label)
              .join(", ")}
            .
          </p>
        </>
      ) : null}
    </div>
  );
}
