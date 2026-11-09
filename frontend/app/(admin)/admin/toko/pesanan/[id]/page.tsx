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
      <div className="space-y-2">
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2"
          render={<Link href="/admin/toko/pesanan" />}
        >
          <ChevronLeft />
          Kembali
        </Button>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-heading text-2xl font-semibold tracking-tight">
              {order.order_number}
            </h1>
            <p className="text-sm text-muted-foreground">
              Dibuat {formatWaktu(order.created_at)}
            </p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>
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

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Package className="size-4" />
                Item Pesanan
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {(order.items ?? []).map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 border-b pb-3 last:border-0 last:pb-0"
                >
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.author ?? "—"}
                      {item.isbn ? ` · ${item.isbn}` : ""}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatRupiah(item.price)} × {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-semibold">
                    {formatRupiah(item.subtotal)}
                  </p>
                </div>
              ))}

              <dl className="space-y-1 border-t pt-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd>{formatRupiah(order.subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">
                    Ongkir
                    {order.shipping.zone
                      ? ` (${order.shipping.zone.name})`
                      : ""}
                  </dt>
                  <dd>{formatRupiah(order.shipping_cost)}</dd>
                </div>
                <div className="flex justify-between border-t pt-2 text-base font-semibold">
                  <dt>Total</dt>
                  <dd>{formatRupiah(order.total)}</dd>
                </div>
              </dl>

              {order.notes ? (
                <p className="border-t pt-3 text-sm text-muted-foreground">
                  Catatan pembeli: {order.notes}
                </p>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ReceiptText className="size-4" />
                Pembayaran
              </CardTitle>
              <CardDescription>
                Transfer manual — verifikasi setelah bukti dicek.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {(order.payments ?? []).length === 0 ? (
                <p className="text-muted-foreground">
                  Belum ada bukti pembayaran diunggah.
                </p>
              ) : (
                (order.payments ?? []).map((payment) => (
                  <div
                    key={payment.id}
                    className="flex flex-wrap items-start justify-between gap-2 border-b pb-3 last:border-0 last:pb-0"
                  >
                    <div>
                      <p className="font-medium">
                        {payment.method_label} ·{" "}
                        {formatRupiah(payment.amount)}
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
            </CardContent>
          </Card>

          {(order.shipments ?? []).length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Truck className="size-4" />
                  Pengiriman
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                {(order.shipments ?? []).map((shipment) => (
                  <div key={shipment.id}>
                    <p className="font-medium">
                      {shipment.courier}
                      {shipment.service ? ` ${shipment.service}` : ""} —{" "}
                      {shipment.tracking_number}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Dikirim {formatWaktu(shipment.shipped_at)}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : null}

          {(order.history ?? []).length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Riwayat Status</CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="space-y-3">
                  {(order.history ?? []).map((history) => (
                    <li key={history.id} className="flex gap-3 text-sm">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                      <div>
                        <p className="font-medium">
                          {history.to_status_label}
                        </p>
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
              </CardContent>
            </Card>
          ) : null}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin className="size-4" />
                Kontak & Alamat
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="font-medium">{order.contact.name}</p>
                <p className="text-muted-foreground">{order.contact.email}</p>
                <p className="text-muted-foreground">{order.contact.phone}</p>
              </div>
              <div className="border-t pt-3">
                <p className="font-medium">{order.shipping.name}</p>
                <p className="text-muted-foreground">
                  {order.shipping.phone}
                </p>
                <p>{order.shipping.address}</p>
                <p>
                  {order.shipping.city}, {order.shipping.province}{" "}
                  {order.shipping.postal_code}
                </p>
                {order.shipping.zone ? (
                  <p className="text-xs text-muted-foreground">
                    Zona: {order.shipping.zone.name}
                  </p>
                ) : null}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Aksi Admin</CardTitle>
              <CardDescription>
                Setiap aksi tercatat di riwayat status pesanan.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {menungguVerifikasi ? (
                <>
                  <form action={verifikasiPembayaranAction}>
                    <input type="hidden" name="id" value={order.id} />
                    <Button type="submit" className="w-full">
                      Verifikasi Pembayaran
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
                      Tolak Pembayaran
                    </Button>
                  </form>
                </>
              ) : null}

              {sudahBayar ? (
                <form action={prosesPesananAction}>
                  <input type="hidden" name="id" value={order.id} />
                  <Button type="submit" className="w-full">
                    Mulai Proses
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
                    <Label htmlFor="tracking_number">Nomor Resi</Label>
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
                    Tandai Dikirim
                  </Button>
                </form>
              ) : null}

              {dikirim ? (
                <form action={selesaikanPesananAdminAction}>
                  <input type="hidden" name="id" value={order.id} />
                  <Button type="submit" className="w-full">
                    Tandai Selesai
                  </Button>
                </form>
              ) : null}

              {bisaDibatalkan ? (
                <form
                  action={batalkanPesananAdminAction}
                  className="space-y-2 border-t pt-4"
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
                    Batalkan & Kembalikan Stok
                  </Button>
                </form>
              ) : null}

              {order.status === "completed" ||
              order.status === "cancelled" ||
              order.status === "expired" ? (
                <p className="text-sm text-muted-foreground">
                  Pesanan sudah final — tidak ada aksi lanjutan.
                </p>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
