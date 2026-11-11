import { Download, TrendingUp } from "lucide-react";
import Link from "next/link";

import {
  AdminPageHeader,
  Panel,
  StatGrid,
  StatTile,
} from "@/components/admin/admin-ui";
import { OrderStatusBadge } from "@/components/store/order-status-badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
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

export const metadata = { title: "Laporan Penjualan" };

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
      <AdminPageHeader
        title="Laporan Penjualan"
        description="Ringkasan penjualan, produk terlaris, dan ekspor CSV."
        meta={
          report
            ? `${formatTanggalPendek(report.range.from)} — ${formatTanggalPendek(report.range.to)}`
            : "Studio Toko · Laporan"
        }
        actions={
          <Button variant="outline" render={<a href={csvHref} />}>
            <Download />
            Unduh CSV
          </Button>
        }
      />

      <Panel title="Filter periode" bodyClassName="p-3 sm:p-4">
        <form
          action="/admin/toko/laporan"
          method="get"
          className="grid gap-3 sm:grid-cols-[1fr_1fr_auto_auto]"
        >
          <div className="space-y-1.5">
            <label
              htmlFor="from"
              className="font-mono text-[0.6875rem] tracking-[0.08em] text-muted-foreground uppercase"
            >
              Dari tanggal
            </label>
            <Input id="from" name="from" type="date" defaultValue={from} />
          </div>
          <div className="space-y-1.5">
            <label
              htmlFor="to"
              className="font-mono text-[0.6875rem] tracking-[0.08em] text-muted-foreground uppercase"
            >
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
      </Panel>

      {galat ? (
        <Alert variant="destructive">
          <AlertDescription>{galat}</AlertDescription>
        </Alert>
      ) : null}

      {report ? (
        <>
          <StatGrid className="lg:grid-cols-4">
            <StatTile
              label="Pendapatan"
              value={formatRupiah(report.summary.revenue)}
              accent="red"
              hint={`${formatTanggalPendek(report.range.from)} — ${formatTanggalPendek(report.range.to)}`}
            />
            <StatTile
              label="Pesanan dibayar"
              value={report.summary.paid_orders}
            />
            <StatTile label="Buku terjual" value={report.summary.items_sold} />
            <StatTile
              label="Rata-rata pesanan"
              value={formatRupiah(report.summary.average_order)}
            />
          </StatGrid>

          <div className="grid items-start gap-6 lg:grid-cols-2">
            <Panel
              title={
                <span className="flex items-center gap-2">
                  <TrendingUp aria-hidden className="size-4" />
                  Produk terlaris
                </span>
              }
              description="Berdasarkan jumlah buku terjual pada periode ini."
              bodyClassName="p-0"
            >
              {report.top_products.length === 0 ? (
                <p className="p-4 text-sm text-muted-foreground">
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
                          <span className="line-clamp-2">{product.title}</span>
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs tabular-nums">
                          {product.quantity}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs tabular-nums">
                          {formatRupiah(product.revenue)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </Panel>

            <Panel
              title="Pesanan per status"
              description="Semua pesanan yang dibuat pada periode ini."
            >
              {Object.keys(report.status_counts).length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Tidak ada pesanan.
                </p>
              ) : (
                <ul className="divide-y divide-border text-sm">
                  {Object.entries(report.status_counts).map(
                    ([status, total]) => (
                      <li
                        key={status}
                        className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"
                      >
                        <OrderStatusBadge status={status as OrderStatus} />
                        <span className="font-mono text-xs font-semibold tabular-nums">
                          {total}
                        </span>
                      </li>
                    ),
                  )}
                </ul>
              )}
            </Panel>
          </div>

          <Panel
            title="Rekap harian (pesanan dibayar)"
            description="Hanya pesanan berstatus dibayar/diproses/dikirim/selesai."
            bodyClassName="p-0"
          >
            {report.daily.length === 0 ? (
              <p className="p-4 text-sm text-muted-foreground">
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
                      <TableCell className="text-right font-mono text-xs tabular-nums">
                        {row.orders}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums">
                        {formatRupiah(row.revenue)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Panel>

          <p className="text-xs leading-relaxed text-muted-foreground">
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
