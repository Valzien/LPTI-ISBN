import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  Package,
  Plus,
  ShoppingBag,
  Truck,
} from "lucide-react";
import Link from "next/link";

import {
  AdminEmptyState,
  AdminPageHeader,
  Panel,
} from "@/components/admin/admin-ui";
import { OrderStatusBadge } from "@/components/store/order-status-badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { formatRupiah, formatWaktu } from "@/lib/format";
import type { AdminStoreDashboard } from "@/lib/types";

export const metadata = { title: "Ringkasan Toko" };

export default async function AdminTokoPage() {
  let data: AdminStoreDashboard | null = null;
  let galat: string | null = null;

  try {
    data = await apiFetch<AdminStoreDashboard>(
      "/api/v1/admin/store/dashboard",
    );
  } catch {
    galat = "Dasbor toko belum bisa dimuat. Pastikan backend berjalan.";
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <AdminPageHeader
          title="Ringkasan Toko"
          description="Ringkasan penjualan dan operasional Unpam Press Store."
        />
        <Alert variant="destructive">
          <AlertDescription>{galat}</AlertDescription>
        </Alert>
      </div>
    );
  }

  const stats = [
    {
      label: "Pendapatan hari ini",
      value: formatRupiah(data.today_revenue),
      meta: "Lihat laporan penjualan",
      icon: Banknote,
      href: "/admin/toko/laporan",
    },
    {
      label: "Menunggu verifikasi",
      value: String(data.counts.awaiting_confirmation ?? 0),
      meta: "Pembayaran perlu dicek",
      icon: ShoppingBag,
      href: "/admin/toko/pesanan?status=awaiting_confirmation",
    },
    {
      label: "Belum dibayar",
      value: String(data.counts.pending_payment ?? 0),
      meta: "Menunggu transfer pembeli",
      icon: Package,
      href: "/admin/toko/pesanan?status=pending_payment",
    },
    {
      label: "Perlu dikirim",
      value: String(data.counts.processing ?? 0),
      meta: "Siap diproses gudang",
      icon: Truck,
      href: "/admin/toko/pesanan?status=processing",
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Ringkasan Toko"
        description="Ringkasan penjualan dan operasional Unpam Press Store. Verifikasi pembayaran dulu, lalu siapkan pengiriman."
        meta={`Meja 02 · ${data.latest_orders.length} pesanan terakhir · ${data.low_stock.length} produk stok menipis`}
        actions={
          <>
            <Button render={<Link href="/admin/toko/produk/baru" />}>
              <Plus />
              Tambah produk
            </Button>
            <Button
              variant="outline"
              render={<Link href="/admin/toko/pesanan" />}
            >
              Semua pesanan
            </Button>
          </>
        }
      />

      <div className="grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="group bg-sheet px-4 py-4 transition-colors hover:bg-muted/40"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[0.6875rem] leading-tight tracking-[0.1em] text-muted-foreground uppercase">
                {stat.label}
              </p>
              <stat.icon className="size-4 shrink-0 text-muted-foreground" />
            </div>
            <p className="mt-3 font-heading text-2xl leading-none font-semibold tracking-[-0.02em] tabular-nums">
              {stat.value}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              {stat.meta}
            </p>
          </Link>
        ))}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
        <Panel
          title="Pesanan terbaru"
          description="5 pesanan terakhir masuk."
          bodyClassName="p-0"
          action={
            <Button
              variant="ghost"
              size="sm"
              className="-mr-2"
              render={<Link href="/admin/toko/pesanan" />}
            >
              Semua pesanan
              <ArrowRight />
            </Button>
          }
        >
          {data.latest_orders.length === 0 ? (
            <div className="p-4">
              <AdminEmptyState
                title="Belum ada pesanan."
                description="Pesanan baru dari toko akan tampil di sini."
              />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nomor</TableHead>
                  <TableHead>Pembeli</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.latest_orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>
                      <Link
                        href={`/admin/toko/pesanan/${order.id}`}
                        className="font-mono text-xs font-medium hover:underline"
                      >
                        {order.order_number}
                      </Link>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatWaktu(order.created_at)}
                      </p>
                    </TableCell>
                    <TableCell>{order.contact.name}</TableCell>
                    <TableCell>
                      <OrderStatusBadge status={order.status} />
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums">
                      {formatRupiah(order.total)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Panel>

        <Panel
          title="Stok menipis"
          description="Produk aktif dengan stok ≤ 5."
          action={
            <AlertTriangle aria-hidden className="size-4 text-press-red" />
          }
        >
          {data.low_stock.length === 0 ? (
            <p className="text-sm text-muted-foreground">Semua stok aman.</p>
          ) : (
            <ul className="divide-y divide-border">
              {data.low_stock.map((product) => (
                <li
                  key={product.id}
                  className="flex items-start justify-between gap-3 py-2 first:pt-0 last:pb-0"
                >
                  <Link
                    href={`/admin/toko/produk/${product.id}`}
                    className="line-clamp-2 text-sm leading-relaxed hover:underline"
                  >
                    {product.title}
                  </Link>
                  <span className="shrink-0 border border-press-red px-1.5 py-0.5 font-mono text-[0.6875rem] font-semibold text-press-red tabular-nums">
                    {product.stock}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
