import { Badge } from "@/components/ui/badge";
import type { OrderStatus } from "@/lib/types";

const LABEL: Record<OrderStatus, string> = {
  pending_payment: "Menunggu Pembayaran",
  awaiting_confirmation: "Menunggu Verifikasi",
  paid: "Dibayar",
  processing: "Diproses",
  shipped: "Dikirim",
  completed: "Selesai",
  cancelled: "Dibatalkan",
  expired: "Kedaluwarsa",
};

const VARIANT: Record<
  OrderStatus,
  "default" | "secondary" | "outline" | "destructive"
> = {
  pending_payment: "outline",
  awaiting_confirmation: "secondary",
  paid: "default",
  processing: "default",
  shipped: "secondary",
  completed: "secondary",
  cancelled: "destructive",
  expired: "destructive",
};

/** Badge warna status pesanan toko. */
export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge variant={VARIANT[status]}>{LABEL[status]}</Badge>;
}
