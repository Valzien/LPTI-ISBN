import {
  Banknote,
  Clock,
  Download,
  MapPin,
  Package,
  ReceiptText,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CopyOrderLink } from "@/components/store/copy-order-link";
import { OrderActions } from "@/components/store/order-actions";
import { OrderStatusBadge } from "@/components/store/order-status-badge";
import { PaymentProofForm } from "@/components/store/payment-proof-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ApiError } from "@/lib/api";
import { formatRupiah, formatWaktu } from "@/lib/format";
import { fetchStoreOrder, fetchStoreSettings } from "@/lib/store";
import type { StoreOrder, StoreSettings } from "@/lib/types";

export const metadata = { title: "Detail Pesanan" };

type SearchParams = Record<string, string | string[] | undefined>;

function satu(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

const LANGKAH = [
  "pending_payment",
  "awaiting_confirmation",
  "paid",
  "processing",
  "shipped",
  "completed",
] as const;

const LANGKAH_LABEL: Record<(typeof LANGKAH)[number], string> = {
  pending_payment: "Dibuat",
  awaiting_confirmation: "Bukti dikirim",
  paid: "Dibayar",
  processing: "Diproses",
  shipped: "Dikirim",
  completed: "Selesai",
};

export default async function DetailPesananPage({
  params,
  searchParams,
}: {
  params: Promise<{ nomor: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const [{ nomor }, query] = await Promise.all([params, searchParams]);
  const token = satu(query.token);
  const baru = satu(query.baru) === "1";

  let order: StoreOrder;
  let settings: StoreSettings | null = null;

  try {
    [order, settings] = await Promise.all([
      fetchStoreOrder(nomor, token || undefined),
      fetchStoreSettings().catch(() => null),
    ]);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 403)) {
      notFound();
    }

    throw error;
  }

  const aktif = LANGKAH.indexOf(order.status as (typeof LANGKAH)[number]);
  const terbayar =
    order.status === "paid" ||
    order.status === "processing" ||
    order.status === "shipped" ||
    order.status === "completed";
  const menungguBayar =
    order.status === "pending_payment" ||
    order.status === "awaiting_confirmation";

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
        <div className="space-y-2">
          <Link
            href="/toko"
            className="inline-flex min-h-9 items-center text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            ← Kembali ke katalog
          </Link>
          <h1 className="font-heading text-2xl font-semibold tracking-[-0.03em] sm:text-4xl">
            Pesanan {order.order_number}
          </h1>
          <p className="font-mono text-[0.6875rem] tracking-[0.06em] text-muted-foreground uppercase">
            Dibuat {formatWaktu(order.created_at)}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      {token ? (
        <Alert className="mb-6">
          <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="max-w-[62ch]">
              {baru ? "Pesanan berhasil dibuat. " : ""}
              Simpan tautan halaman ini supaya kamu bisa unggah bukti transfer
              dan cek status kapan saja. Jangan bagikan tautan ini ke orang
              lain.
            </span>
            <div className="flex flex-wrap gap-2">
              <CopyOrderLink />
              <Button
                variant="outline"
                size="cta"
                className="h-11 px-4 text-xs"
                render={<Link href="/lacak" />}
              >
                Lacak pesanan
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      ) : null}

      {order.status === "cancelled" || order.status === "expired" ? (
        <Alert variant="destructive" className="mb-6">
          <AlertDescription>
            {order.status === "cancelled"
              ? `Pesanan dibatalkan. ${order.cancel_reason ?? ""}`
              : "Pesanan kedaluwarsa karena melewati batas pembayaran. Silakan buat pesanan baru."}
          </AlertDescription>
        </Alert>
      ) : null}

      {menungguBayar ? (
        <Alert className="mb-6">
          <AlertDescription className="flex flex-wrap items-center gap-2">
            <Clock className="size-4" />
            Selesaikan pembayaran sebelum{" "}
            <strong>{formatWaktu(order.expires_at)}</strong>. Setelah transfer,
            unggah bukti di bawah agar admin bisa verifikasi.
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-6">
          {aktif >= 0 ? (
            <Card>
              <CardContent className="pt-4">
                <ol className="grid gap-2 sm:grid-cols-6">
                  {LANGKAH.map((langkah, index) => {
                    const selesai = index <= aktif;

                    return (
                      <li key={langkah} className="flex items-center gap-2">
                        <span
                          className={`flex size-7 shrink-0 items-center justify-center border font-mono text-[0.6875rem] font-semibold ${
                            selesai
                              ? "border-ink bg-ink text-paper"
                              : "border-border text-muted-foreground"
                          }`}
                        >
                          {index + 1}
                        </span>
                        <span
                          className={`text-xs ${
                            selesai
                              ? "font-medium text-foreground"
                              : "text-muted-foreground"
                          }`}
                        >
                          {LANGKAH_LABEL[langkah]}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </CardContent>
            </Card>
          ) : null}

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
                  <div className="min-w-0">
                    <p className="font-medium">{item.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.author ?? "—"}
                      {item.isbn ? ` · ISBN ${item.isbn}` : ""}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatRupiah(item.price)} × {item.quantity}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold">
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
            </CardContent>
          </Card>

          {menungguBayar ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Banknote className="size-4" />
                  Instruksi Pembayaran
                </CardTitle>
                <CardDescription>
                  Transfer manual, lalu unggah bukti. Admin akan memverifikasi.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border-l-2 border-press-blue bg-paper py-2 pl-4 text-sm">
                  <p className="text-muted-foreground">Transfer ke</p>
                  <p className="text-base font-semibold">
                    {settings?.bank.name ?? "Bank"} —{" "}
                    {settings?.bank.account || "Nomor rekening belum diatur"}
                  </p>
                  <p className="text-muted-foreground">
                    a.n. {settings?.bank.holder ?? "Unpam Press"}
                  </p>
                  <p className="mt-2">
                    Nominal:{" "}
                    <strong>{formatRupiah(order.total)}</strong>
                  </p>
                </div>

                <PaymentProofForm
                  orderNumber={order.order_number}
                  token={token}
                />
              </CardContent>
            </Card>
          ) : null}

          {(order.payments ?? []).length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <ReceiptText className="size-4" />
                  Riwayat Pembayaran
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {(order.payments ?? []).map((payment) => (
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
                          Catatan admin: {payment.rejection_reason}
                        </p>
                      ) : null}
                    </div>
                    {payment.has_proof ? (
                      <Button
                        variant="outline"
                        size="sm"
                        render={
                          <a
                            href={`/api/store/payments/${payment.id}/proof${
                              token
                                ? `?token=${encodeURIComponent(token)}`
                                : ""
                            }`}
                          />
                        }
                      >
                        <Download />
                        Bukti
                      </Button>
                    ) : null}
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : null}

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

          {order.can.cancel || order.can.complete ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Aksi Pesanan</CardTitle>
              </CardHeader>
              <CardContent>
                <OrderActions
                  orderNumber={order.order_number}
                  token={token}
                  canCancel={order.can.cancel}
                  canComplete={order.can.complete}
                />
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
                Alamat Pengiriman
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="font-medium">{order.shipping.name}</p>
              <p className="text-muted-foreground">{order.shipping.phone}</p>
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
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Kontak Pemesan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p className="font-medium">{order.contact.name}</p>
              <p className="text-muted-foreground">{order.contact.email}</p>
              <p className="text-muted-foreground">{order.contact.phone}</p>
            </CardContent>
          </Card>

          {order.notes ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Catatan</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                {order.notes}
              </CardContent>
            </Card>
          ) : null}

          {terbayar ? (
            <Alert>
              <AlertDescription>
                Pembayaran sudah diverifikasi. Pantau status pengiriman di
                halaman ini.
              </AlertDescription>
            </Alert>
          ) : null}
        </div>
      </div>
    </div>
  );
}
