import Link from "next/link";

import {
  ADMIN_SELECT_CLASS,
  AdminEmptyState,
  AdminPageHeader,
  Panel,
} from "@/components/admin/admin-ui";
import { OrderStatusBadge } from "@/components/store/order-status-badge";
import { Pagination } from "@/components/store/pagination";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FilterForm } from "@/components/ui/filter-form";
import { FilterSearch } from "@/components/ui/filter-search";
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
      <AdminPageHeader
        title="Pesanan Toko"
        description="Verifikasi pembayaran, proses, kirim, dan selesaikan pesanan."
        meta={`${meta.total} pesanan · halaman ${meta.current_page} dari ${meta.last_page}`}
      />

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

      <Panel title="Filter pesanan" bodyClassName="p-3 sm:p-4">
        <FilterForm
          action="/admin/toko/pesanan"
          className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_10rem_10rem_auto] xl:items-end"
        >
          <FilterSearch
            name="q"
            defaultValue={q}
            label="Cari pesanan"
            placeholder="Nomor, nama, email, HP"
            className="sm:col-span-2 xl:col-span-1"
          />
          <select
            name="status"
            defaultValue={status}
            aria-label="Filter status"
            className={ADMIN_SELECT_CLASS}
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
        </FilterForm>
      </Panel>

      <Panel
        title="Daftar pesanan"
        description={`${meta.total} pesanan.`}
        bodyClassName="p-0"
      >
        {orders.length === 0 ? (
          <div className="p-4">
            <AdminEmptyState
              title="Belum ada pesanan yang cocok."
              description="Ubah kata kunci atau filter status dan tanggal."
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
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>
                    <Link
                      href={`/admin/toko/pesanan/${order.id}`}
                      className="font-mono text-xs font-medium hover:underline"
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
                  <TableCell className="text-right font-mono text-xs tabular-nums">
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

        <div className="border-t border-border px-4 py-3">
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
      </Panel>
    </div>
  );
}
