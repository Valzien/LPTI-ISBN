/**
 * Kontrak tipe TypeScript untuk REST API LPTI-ISBN (/api/v1).
 *
 * Sumber kebenaran: backend Laravel (docs/API.md, API Resources, dan enum PHP).
 * Jika backend berubah, perbarui tipe ini terlebih dahulu.
 */

export type UserRole = "applicant" | "admin" | "super_admin";

export type ApplicantType = "author" | "publisher_rep";

export type SubmissionStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "needs_revision"
  | "resubmitted"
  | "approved_for_processing"
  | "isbn_assigned"
  | "rejected";

export type DocumentReviewStatus = "pending" | "approved" | "rejected";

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
  /** Jumlah pengajuan — hanya diisi pada endpoint daftar/detail admin. */
  submissions_count?: number;
}

/** Bentuk objek pengajuan buku (kolom book_submissions + turunan resource). */
export interface BookSubmission {
  id: number;
  user_id: number;
  submission_number: string;
  status: SubmissionStatus;
  status_label: string;
  is_editable: boolean;
  title: string;
  subtitle: string | null;
  main_author: string;
  additional_authors: string | null;
  editor: string | null;
  translator: string | null;
  publisher_name: string | null;
  planned_publication_year: number | null;
  edition: string | null;
  language: string | null;
  publication_format: string | null;
  synopsis: string | null;
  page_count: number | null;
  book_size: string | null;
  notes: string | null;
  isbn_number: string | null;
  isbn_source_note: string | null;
  isbn_assigned_at: string | null;
  created_at: string;
  updated_at: string;
  /** Hanya ada pada respons detail (di-eager-load). */
  user?: User;
  documents?: SubmissionDocument[];
  status_histories?: SubmissionStatusHistory[];
}

/** Berkas dokumen persyaratan yang diunggah pemohon (privat). */
export interface SubmissionDocument {
  id: number;
  book_submission_id: number;
  document_requirement_id: number | null;
  requirement_name: string | null;
  original_filename: string;
  mime_type: string;
  file_size: number;
  review_status: DocumentReviewStatus;
  review_status_label: string;
  admin_note: string | null;
  created_at: string;
  updated_at: string;
}

/** Satu entri riwayat status (timeline) pengajuan. */
export interface SubmissionStatusHistory {
  id: number;
  previous_status: SubmissionStatus | null;
  previous_status_label: string | null;
  new_status: SubmissionStatus;
  new_status_label: string;
  note: string | null;
  actor_name: string | null;
  created_at: string;
}

/**
 * Persyaratan dokumen — dibuat/dikelola admin, dibaca pemohon
 * untuk form unggah (GET /document-requirements).
 */
export interface DocumentRequirement {
  id: number;
  name: string;
  description: string | null;
  allowed_mime_types: string[];
  max_file_size: number;
  is_required: boolean;
  is_active: boolean;
  sort_order: number;
}

/** Meta berpaginasi dari daftar (docs/API.md §1). */
export interface ApiMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  message?: string;
}

/** Satu baris jumlah pengajuan per status (GET /admin/dashboard). */
export interface StatusCount {
  status: SubmissionStatus;
  label: string;
  total: number;
}

/**
 * Bentuk data GET /api/v1/admin/dashboard (docs/API.md §3.4) —
 * seluruh angka dihitung dari database, bukan angka dummy.
 */
export interface AdminDashboardStats {
  total: number;
  /** Diajukan + Diajukan Ulang (menunggu mulai verifikasi). */
  needs_check: number;
  under_review: number;
  needs_revision: number;
  /** ISBN Ditetapkan + Ditolak (alur selesai). */
  finished: number;
  by_status: StatusCount[];
  /** Maksimal 10 pengajuan terbaru, urut terbaru. */
  recent: BookSubmission[];
}

/* ===========================================================================
 * Notifikasi, statistik pemohon, laporan & audit (Tahap 7)
 * ========================================================================== */

/**
 * Notifikasi dalam aplikasi milik pengguna (GET /api/v1/notifications).
 * Data berasal dari kanal database Laravel (docs/API.md §3.3).
 */
export interface AppNotification {
  id: string;
  title: string | null;
  message: string | null;
  submission_id: number | null;
  submission_number: string | null;
  status: SubmissionStatus | null;
  status_label: string | null;
  is_read: boolean;
  read_at: string | null;
  created_at: string | null;
}

/** Ringkasan pengajuan milik pemohon (GET /api/v1/submissions/stats). */
export interface SubmissionStats {
  total: number;
  by_status: StatusCount[];
  unread_notifications: number;
}

/** Ringkasan laporan admin (GET /api/v1/admin/reports/submissions). */
export interface ReportSummary {
  generated_at: string;
  filters: {
    status: SubmissionStatus | null;
    date_from: string | null;
    date_to: string | null;
  };
  total: number;
  by_status: StatusCount[];
}

/** Satu baris log audit (GET /api/v1/admin/audit-log). */
export interface AuditLogEntry {
  id: number;
  action: string;
  actor: { id: number; name: string } | null;
  entity_type: string | null;
  entity_id: number | null;
  metadata: Record<string, unknown> | null;
  ip_address: string | null;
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
