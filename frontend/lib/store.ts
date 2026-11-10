import "server-only";

import { cookies } from "next/headers";

import { apiFetch, apiFetchWithMeta } from "./api";
import type {
  ApiMeta,
  StoreCart,
  StoreCategory,
  StoreOrder,
  StoreProduct,
  StoreSettings,
  StoreShippingZone,
} from "./types";

/** Nama cookie httpOnly token keranjang tamu (dibaca/ditulis server saja). */
export const STORE_CART_COOKIE = "store_cart_token";

/** Membaca token keranjang tamu dari cookie (null bila belum ada). */
export async function getCartToken(): Promise<string | null> {
  const cookieStore = await cookies();

  return cookieStore.get(STORE_CART_COOKIE)?.value ?? null;
}

/** Header keranjang untuk pemanggilan API (tamu maupun login). */
export async function cartHeaders(): Promise<Record<string, string>> {
  const token = await getCartToken();

  return token ? { "X-Cart-Token": token } : {};
}

/** Isi keranjang saat ini (kosong bila belum ada). */
export async function fetchCart(): Promise<StoreCart> {
  return apiFetch<StoreCart>("/api/v1/store/cart", {
    headers: await cartHeaders(),
  });
}

/** Parameter katalog toko (sesuai StoreProductController@index). */
export interface StoreProductQuery {
  q?: string;
  category?: string;
  sort?: "newest" | "price_asc" | "price_desc" | "title";
  featured?: boolean;
  price_min?: number;
  price_max?: number;
  page?: number;
  per_page?: number;
}

/** Daftar produk publik + meta paginasi. */
export async function fetchStoreProducts(
  query: StoreProductQuery = {},
): Promise<{ data: StoreProduct[]; meta: ApiMeta }> {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") {
      continue;
    }

    // Laravel memvalidasi query boolean sebagai 1/0, bukan "true"/"false".
    params.set(
      key,
      typeof value === "boolean" ? (value ? "1" : "0") : String(value),
    );
  }

  const suffix = params.toString();

  return apiFetchWithMeta<StoreProduct[]>(
    `/api/v1/store/products${suffix ? `?${suffix}` : ""}`,
  );
}

/** Detail produk berdasarkan slug (melempar ApiError 404 bila tidak tampil). */
export async function fetchStoreProduct(slug: string): Promise<StoreProduct> {
  return apiFetch<StoreProduct>(
    `/api/v1/store/products/${encodeURIComponent(slug)}`,
  );
}

/** Kategori aktif beserta jumlah produk tampil. */
export async function fetchStoreCategories(): Promise<StoreCategory[]> {
  return apiFetch<StoreCategory[]>("/api/v1/store/categories");
}

/** Zona ongkir aktif. */
export async function fetchShippingZones(): Promise<StoreShippingZone[]> {
  return apiFetch<StoreShippingZone[]>("/api/v1/store/shipping-zones");
}

/** Rekening transfer, kontak, dan batas waktu pembayaran. */
export async function fetchStoreSettings(): Promise<StoreSettings> {
  return apiFetch<StoreSettings>("/api/v1/store/settings");
}

/**
 * Detail pesanan. `token` wajib untuk tamu; pembeli login cukup cookie sesi.
 */
export async function fetchStoreOrder(
  orderNumber: string,
  token?: string,
): Promise<StoreOrder> {
  const suffix = token ? `?token=${encodeURIComponent(token)}` : "";

  return apiFetch<StoreOrder>(
    `/api/v1/store/orders/${encodeURIComponent(orderNumber)}${suffix}`,
  );
}

/** Riwayat pesanan milik pembeli yang login. */
export async function fetchMyStoreOrders(
  page = 1,
): Promise<{ data: StoreOrder[]; meta: ApiMeta }> {
  return apiFetchWithMeta<StoreOrder[]>(
    `/api/v1/store/orders?page=${Math.max(1, page)}`,
  );
}
