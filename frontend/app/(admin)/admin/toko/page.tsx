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

export const metadata = { title: "Dashboard Toko" };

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
      <>
        <div className="mb-6">
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            Dashboard Toko
          </h1>
        </div>
        <Alert variant="destructive">
          <AlertDescription>{galat}</AlertDescription>
        </Alert>
      </>
    );
  }

  const stats = [
    {
      label: "Pendapatan hari ini",
      value: formatRupiah(data.today_revenue),
      icon: Banknote,
      href: "/admin/toko/laporan",
    },
    {
      label: "Menunggu verifikasi",
      value: String(data.counts.awaiting_confirmation ?? 0),
      icon: ShoppingBag,
      href: "/admin/toko/pesanan?status=awaiting_confirmation",
    },
    {
      label: "Belum dibayar",
      value: String(data.counts.pending_payment ?? 0),
      icon: Package,
      href: "/admin/toko/pesanan?status=pending_payment",
    },
    {
      label: "Perlu dikirim",
      value: String(data.counts.processing ?? 0),
      icon: Truck,
      href: "/admin/toko/pesanan?status=processing",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            Dashboard Toko
          </h1>
          <p className="text-sm text-muted-foreground">
            Ringkasan penjualan & operasional Unpam Press Store.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button render={<Link href="/admin/toko/produk/baru" />}>
            <Plus />
            Tambah Produk
          </Button>
          <Button
            variant="outline"
            render={<Link href="/admin/toko/pesanan" />}
          >
            Semua Pesanan
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href}>
            <Card className="h-full transition-shadow hover:shadow-md">
              <CardContent className="space-y-2 pt-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                  <stat.icon className="size-4 text-muted-foreground" />
                </div>
                <p className="text-2xl font-semibold">{stat.value}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Pesanan Terbaru</CardTitle>
            <CardDescription>5 pesanan terakhir masuk.</CardDescription>
          </CardHeader>
          <CardContent>
            {data.latest_orders.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Belum ada pesanan.
              </p>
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
                          className="font-medium hover:underline"
                        >
                          {order.order_number}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {formatWaktu(order.created_at)}
                        </p>
                      </TableCell>
                      <TableCell>{order.contact.name}</TableCell>
                      <TableCell>
                        <OrderStatusBadge status={order.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        {formatRupiah(order.total)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
            <div className="pt-3">
              <Button
                variant="ghost"
                size="sm"
                className="-ml-2"
                render={<Link href="/admin/toko/pesanan" />}
              >
                Lihat semua pesanan
                <ArrowRight />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="size-4" />
              Stok Menipis
            </CardTitle>
            <CardDescription>Produk aktif dengan stok ≤ 5.</CardDescription>
          </CardHeader>
          <CardContent>
            {data.low_stock.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Semua stok aman.
              </p>
            ) : (
              <ul className="space-y-2 text-sm">
                {data.low_stock.map((product) => (
                  <li
                    key={product.id}
                    className="flex items-center justify-between gap-2"
                  >
                    <Link
                      href={`/admin/toko/produk/${product.id}`}
                      className="line-clamp-2 hover:underline"
                    >
                      {product.title}
                    </Link>
                    <span className="shrink-0 text-xs font-medium">
                      {product.stock}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
