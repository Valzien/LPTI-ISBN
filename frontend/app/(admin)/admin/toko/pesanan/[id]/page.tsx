import {
  ChevronLeft,
  Download,
  MapPin,
  Package,
  ReceiptText,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AdminPageHeader, Panel } from "@/components/admin/admin-ui";
import { OrderStatusBadge } from "@/components/store/order-status-badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, apiFetch } from "@/lib/api";
import { formatRupiah, formatWaktu } from "@/lib/format";
import {
  batalkanPesananAdminAction,
  kirimPesananAction,
  prosesPesananAction,
  selesaikanPesananAdminAction,
  tolakPembayaranAction,
  verifikasiPembayaranAction,
} from "@/lib/store-actions";
import type { OrderStatus, StoreOrder } from "@/lib/types";

export const metadata = { title: "Detail Pesanan Toko" };

type SearchParams = Record<string, string | string[] | undefined>;

function satu(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

const BISA_DIBATALKAN: OrderStatus[] = [
  "pending_payment",
  "awaiting_confirmation",
  "paid",
  "processing",
];

export default async function AdminDetailPesananPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const pesan = satu(query.pesan);
  const galat = satu(query.galat);

  let order: StoreOrder;

  try {
    order = await apiFetch<StoreOrder>(
      `/api/v1/admin/store/orders/${encodeURIComponent(id)}`,
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }

    throw error;
  }

  const menungguVerifikasi = (order.payments ?? []).find(
    (payment) => payment.status === "awaiting_verification",
  );
  const sudahBayar = order.status === "paid";
  const diproses = order.status === "processing";
  const dikirim = order.status === "shipped";
  const bisaDibatalkan = BISA_DIBATALKAN.includes(order.status);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={order.order_number}
        description={`Dibuat ${formatWaktu(order.created_at)} · ${order.contact.name}`}
        meta="Studio Toko · Pesanan"
        actions={
          <>
            <OrderStatusBadge status={order.status} />
            <Button
              variant="outline"
              size="sm"
              render={<Link href="/admin/toko/pesanan" />}
            >
              <ChevronLeft />
              Kembali
            </Button>
          </>
        }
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

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Panel
            title={
              <span className="flex items-center gap-2">
                <Package aria-hidden className="size-4" />
                Item pesanan
              </span>
            }
          >
            <div className="space-y-3">
              {(order.items ?? []).map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 border-b border-border pb-3 last:border-0 last:pb-0"
                >
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {item.author ?? "—"}
                      {item.isbn ? ` · ${item.isbn}` : ""}
                    </p>
                    <p className="font-mono text-xs text-muted-foreground tabular-nums">
                      {formatRupiah(item.price)} × {item.quantity}
                    </p>
                  </div>
                  <p className="shrink-0 font-mono text-xs font-semibold tabular-nums">
                    {formatRupiah(item.subtotal)}
                  </p>
                </div>
              ))}

              <dl className="space-y-1 border-t border-border pt-3 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd className="font-mono text-xs tabular-nums">
                    {formatRupiah(order.subtotal)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">
                    Ongkir
                    {order.shipping.zone
                      ? ` (${order.shipping.zone.name})`
                      : ""}
                  </dt>
                  <dd className="font-mono text-xs tabular-nums">
                    {formatRupiah(order.shipping_cost)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 border-t border-border pt-2 text-base font-semibold">
                  <dt>Total</dt>
                  <dd className="font-mono tabular-nums">
                    {formatRupiah(order.total)}
                  </dd>
                </div>
              </dl>

              {order.notes ? (
                <p className="border-t border-border pt-3 text-sm leading-relaxed text-muted-foreground">
                  Catatan pembeli: {order.notes}
                </p>
              ) : null}
            </div>
          </Panel>

          <Panel
            title={
              <span className="flex items-center gap-2">
                <ReceiptText aria-hidden className="size-4" />
                Pembayaran
              </span>
            }
            description="Transfer manual — verifikasi setelah bukti dicek."
          >
            <div className="space-y-3 text-sm">
              {(order.payments ?? []).length === 0 ? (
                <p className="text-muted-foreground">
                  Belum ada bukti pembayaran diunggah.
                </p>
              ) : (
                (order.payments ?? []).map((payment) => (
                  <div
                    key={payment.id}
                    className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-3 last:border-0 last:pb-0"
                  >
                    <div>
                      <p className="font-medium">
                        {payment.method_label} ·{" "}
                        <span className="font-mono text-xs tabular-nums">
                          {formatRupiah(payment.amount)}
                        </span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {payment.status_label}
                        {payment.created_at
                          ? ` · ${formatWaktu(payment.created_at)}`
                          : ""}
                      </p>
                      {payment.rejection_reason ? (
                        <p className="text-xs text-destructive">
                          Alasan tolak: {payment.rejection_reason}
                        </p>
                      ) : null}
                    </div>
                    {payment.has_proof ? (
                      <Button
                        variant="outline"
                        size="sm"
                        render={
                          <a
                            href={`/api/store/payments/${payment.id}/proof`}
                            target="_blank"
                            rel="noreferrer"
                          />
                        }
                      >
                        <Download />
                        Bukti
                      </Button>
                    ) : null}
                  </div>
                ))
              )}
            </div>
          </Panel>

          {(order.shipments ?? []).length > 0 ? (
            <Panel
              title={
                <span className="flex items-center gap-2">
                  <Truck aria-hidden className="size-4" />
                  Pengiriman
                </span>
              }
            >
              <div className="space-y-2 text-sm">
                {(order.shipments ?? []).map((shipment) => (
                  <div key={shipment.id}>
                    <p className="font-medium">
                      {shipment.courier}
                      {shipment.service ? ` ${shipment.service}` : ""} —{" "}
                      <span className="font-mono text-xs">
                        {shipment.tracking_number}
                      </span>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Dikirim {formatWaktu(shipment.shipped_at)}
                    </p>
                  </div>
                ))}
              </div>
            </Panel>
          ) : null}
        </div>

        <div className="space-y-6">
          <Panel
            title={
              <span className="flex items-center gap-2">
                <MapPin aria-hidden className="size-4" />
                Kontak & alamat
              </span>
            }
          >
            <div className="space-y-3 text-sm">
              <div>
                <p className="font-medium">{order.contact.name}</p>
                <p className="text-muted-foreground">{order.contact.email}</p>
                <p className="text-muted-foreground">{order.contact.phone}</p>
              </div>
              <div className="border-t border-border pt-3">
                <p className="font-medium">{order.shipping.name}</p>
                <p className="text-muted-foreground">{order.shipping.phone}</p>
                <p className="mt-1 leading-relaxed">{order.shipping.address}</p>
                <p className="leading-relaxed">
                  {order.shipping.city}, {order.shipping.province}{" "}
                  {order.shipping.postal_code}
                </p>
                {order.shipping.zone ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Zona: {order.shipping.zone.name}
                  </p>
                ) : null}
              </div>
            </div>
          </Panel>

          <Panel
            title="Aksi admin"
            description="Setiap aksi tercatat di riwayat status pesanan."
          >
            <div className="space-y-4">
              {menungguVerifikasi ? (
                <>
                  <form action={verifikasiPembayaranAction}>
                    <input type="hidden" name="id" value={order.id} />
                    <Button type="submit" className="w-full">
                      Verifikasi pembayaran
                    </Button>
                  </form>

                  <form action={tolakPembayaranAction} className="space-y-2">
                    <input type="hidden" name="id" value={order.id} />
                    <Label htmlFor="reject_reason">Tolak bukti</Label>
                    <Textarea
                      id="reject_reason"
                      name="reason"
                      rows={2}
                      minLength={5}
                      placeholder="Alasan penolakan (min. 5 karakter)"
                      required
                    />
                    <Button
                      type="submit"
                      variant="outline"
                      className="w-full text-destructive"
                    >
                      Tolak pembayaran
                    </Button>
                  </form>
                </>
              ) : null}

              {sudahBayar ? (
                <form action={prosesPesananAction}>
                  <input type="hidden" name="id" value={order.id} />
                  <Button type="submit" className="w-full">
                    Mulai proses
                  </Button>
                </form>
              ) : null}

              {diproses ? (
                <form action={kirimPesananAction} className="space-y-3">
                  <input type="hidden" name="id" value={order.id} />
                  <div className="space-y-1.5">
                    <Label htmlFor="courier">Kurir</Label>
                    <Input
                      id="courier"
                      name="courier"
                      defaultValue="JNE"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="service">Layanan (opsional)</Label>
                    <Input id="service" name="service" placeholder="REG" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="tracking_number">Nomor resi</Label>
                    <Input
                      id="tracking_number"
                      name="tracking_number"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="note">Catatan (opsional)</Label>
                    <Input id="note" name="note" />
                  </div>
                  <Button type="submit" className="w-full">
                    Tandai dikirim
                  </Button>
                </form>
              ) : null}

              {dikirim ? (
                <form action={selesaikanPesananAdminAction}>
                  <input type="hidden" name="id" value={order.id} />
                  <Button type="submit" className="w-full">
                    Tandai selesai
                  </Button>
                </form>
              ) : null}

              {bisaDibatalkan ? (
                <form
                  action={batalkanPesananAdminAction}
                  className="space-y-2 border-t border-border pt-4"
                >
                  <input type="hidden" name="id" value={order.id} />
                  <Label htmlFor="cancel_reason">Batalkan pesanan</Label>
                  <Textarea
                    id="cancel_reason"
                    name="reason"
                    rows={2}
                    minLength={5}
                    placeholder="Alasan pembatalan (min. 5 karakter)"
                    required
                  />
                  <Button
                    type="submit"
                    variant="outline"
                    className="w-full text-destructive"
                  >
                    Batalkan & kembalikan stok
                  </Button>
                </form>
              ) : null}

              {order.status === "completed" ||
              order.status === "cancelled" ||
              order.status === "expired" ? (
                <p className="text-sm text-muted-foreground">
                  Pesanan sudah final, tidak ada aksi lanjutan.
                </p>
              ) : null}
            </div>
          </Panel>

          {(order.history ?? []).length > 0 ? (
            <Panel title="Riwayat status">
              <ol className="space-y-3">
                {(order.history ?? []).map((history) => (
                  <li key={history.id} className="flex gap-3 text-sm">
                    <span
                      aria-hidden
                      className="mt-1.5 size-1.5 shrink-0 bg-ink"
                    />
                    <div>
                      <p className="font-medium">{history.to_status_label}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatWaktu(history.created_at)}
                      </p>
                      {history.note ? (
                        <p className="text-xs text-muted-foreground">
                          {history.note}
                        </p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
            </Panel>
          ) : null}
        </div>
      </div>
    </div>
  );
}
