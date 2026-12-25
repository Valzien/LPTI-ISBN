/**
 * Kontrak tipe TypeScript untuk REST API (/api/v1) yang dipakai toko.
 *
 * Sumber kebenaran: backend Laravel (docs/API.md, API Resources, dan enum PHP).
 * Jika backend berubah, perbarui tipe ini terlebih dahulu.
 */

export type UserRole = "applicant" | "admin" | "super_admin";

export type ApplicantType = "author" | "publisher_rep";

/** Bentuk standar respons API (docs/API.md §Respons). */
export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
}

export interface ApiFailure {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

/** Bentuk objek user sesuai UserResource backend. */
export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  role_label: string;
  phone: string | null;
  applicant_type: ApplicantType | null;
  applicant_type_label: string | null;
  publisher_name: string | null;
  address: string | null;
  created_at: string;
  updated_at: string;
}

/** Meta berpaginasi dari daftar (docs/API.md §1). */
export interface ApiMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  message?: string;
}

/**
 * Notifikasi dalam aplikasi milik pengguna (GET /api/v1/notifications).
 * Data berasal dari kanal database Laravel (docs/API.md §3.3).
 */
export interface AppNotification {
  id: string;
  title: string | null;
  message: string | null;
  order_id: number | null;
  order_number: string | null;
  status: string | null;
  status_label: string | null;
  is_read: boolean;
  read_at: string | null;
  created_at: string | null;
}

/* ===========================================================================
 * Toko buku Unpam Press (Tahap 10–14)
 * ========================================================================== */

export type OrderStatus =
  | "pending_payment"
  | "awaiting_confirmation"
  | "paid"
  | "processing"
  | "shipped"
  | "completed"
  | "cancelled"
  | "expired";

export type PaymentStatus =
  | "pending"
  | "awaiting_verification"
  | "verified"
  | "rejected";

/** Kategori katalog toko (StoreCategoryResource). */
export interface StoreCategory {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  products_count?: number;
}

/** Produk toko (StoreProductResource). */
export interface StoreProduct {
  id: number;
  slug: string;
  title: string;
  subtitle: string | null;
  author: string;
  publisher: string;
  isbn: string | null;
  synopsis: string | null;
  price: number;
  weight_grams: number;
  stock: number;
  is_active: boolean;
  is_featured: boolean;
  published_at: string | null;
  cover_url: string | null;
  category?: { id: number; name: string; slug: string } | null;
  seller?: { id: number; name: string; slug: string } | null;
  created_at?: string | null;
  updated_at?: string | null;
}

/** Satu baris keranjang (StoreCartResource). */
export interface StoreCartItem {
  id: number;
  quantity: number;
  subtotal: number;
  product: StoreProduct;
}

export interface StoreCart {
  items: StoreCartItem[];
  subtotal: number;
  count: number;
}

/** Zona ongkir flat (StoreShippingZoneResource). */
export interface StoreShippingZone {
  id: number;
  name: string;
  cost: number;
  free_min_total: number | null;
  is_active: boolean;
  sort_order: number;
}

/** Informasi transfer & kontak toko (GET /store/settings). */
export interface StoreSettings {
  bank: { name: string; account: string; holder: string };
  contact: { whatsapp: string | null; email: string | null };
  order_expiry_hours: number;
  payment_driver: string;
}

export interface StoreOrderItem {
  id: number;
  store_product_id: number | null;
  title: string;
  author: string | null;
  isbn: string | null;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface StorePayment {
  id: number;
  method: string;
  method_label: string;
  status: PaymentStatus;
  status_label: string;
  amount: number;
  has_proof: boolean;
  rejection_reason: string | null;
  verified_at: string | null;
  paid_at: string | null;
  created_at: string | null;
}

export interface StoreShipment {
  id: number;
  courier: string;
  service: string | null;
  tracking_number: string;
  shipped_at: string | null;
  delivered_at: string | null;
  note: string | null;
}

export interface StoreOrderHistory {
  id: number;
  from_status: OrderStatus | null;
  to_status: OrderStatus;
  to_status_label: string;
  note: string | null;
  actor_id: number | null;
  created_at: string | null;
}

/** Pesanan toko (StoreOrderResource) — detail lengkap. */
export interface StoreOrder {
  id: number;
  order_number: string;
  status: OrderStatus;
  status_label: string;
  subtotal: number;
  shipping_cost: number;
  discount_total: number;
  total: number;
  notes: string | null;
  cancel_reason: string | null;
  expires_at: string | null;
  paid_at: string | null;
  shipped_at: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
  created_at: string | null;
  contact: { name: string; email: string | null; phone: string | null };
  shipping: {
    name: string;
    phone: string;
    address: string;
    city: string;
    province: string;
    postal_code: string;
    zone?: { id: number; name: string; cost: number } | null;
  };
  items?: StoreOrderItem[];
  payments?: StorePayment[];
  shipments?: StoreShipment[];
  history?: StoreOrderHistory[];
  can: { upload_proof: boolean; cancel: boolean; complete: boolean };
}

/** Hasil POST /store/track. */
export interface StoreTrackResult {
  order_number: string;
  status: OrderStatus;
  status_label: string;
  access_token: string;
}

/** Ringkasan dasbor admin toko. */
export interface AdminStoreDashboard {
  counts: Record<OrderStatus, number>;
  today_revenue: number;
  low_stock: StoreProduct[];
  latest_orders: StoreOrder[];
}

/** Laporan penjualan (GET /admin/store/reports/sales). */
export interface StoreSalesReport {
  range: { from: string; to: string };
  summary: {
    revenue: number;
    paid_orders: number;
    items_sold: number;
    average_order: number;
  };
  status_counts: Partial<Record<OrderStatus, number>>;
  top_products: { title: string; quantity: number; revenue: number }[];
  daily: { date: string; orders: number; revenue: number }[];
}
