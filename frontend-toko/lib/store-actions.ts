"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { ApiError, apiFetch } from "./api";
import type { FormState } from "./actions";
import { STORE_CART_COOKIE } from "./store";
import type {
  StoreCart,
  StoreOrder,
  StoreShippingZone,
  StoreTrackResult,
} from "./types";

/**
 * Server Actions modul toko (Tahap 10–14).
 *
 * Semua pemanggilan API tetap dari server (token & cookie httpOnly tidak
 * pernah sampai ke browser). Form yang butuh pesan validasi memakai
 * useActionState; aksi tombol sederhana memakai FormData + redirect (PRG).
 */

export interface StoreFormState extends FormState {
  /** Jumlah item keranjang setelah aksi (untuk badge/notifikasi). */
  cartCount?: number;
}

function errorState(error: unknown): StoreFormState {
  if (error instanceof ApiError) {
    return {
      ok: false,
      message: error.message,
      fieldErrors: error.errors,
    };
  }

  return {
    ok: false,
    message: "Terjadi kesalahan tak terduga. Coba lagi sebentar.",
  };
}

/** Pastikan tamu punya token keranjang; buat baru bila belum ada. */
async function ensureCartToken(): Promise<string> {
  const cookieStore = await cookies();
  const existing = cookieStore.get(STORE_CART_COOKIE)?.value;

  if (existing) {
    return existing;
  }

  const token = crypto.randomUUID();

  cookieStore.set(STORE_CART_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return token;
}

async function cartTokenHeader(): Promise<Record<string, string>> {
  const cookieStore = await cookies();
  const token = cookieStore.get(STORE_CART_COOKIE)?.value;

  return token ? { "X-Cart-Token": token } : {};
}

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function nullableText(formData: FormData, key: string): string | null {
  const value = text(formData, key);

  return value === "" ? null : value;
}

function integer(formData: FormData, key: string, fallback = 0): number {
  const value = Number(formData.get(key));

  return Number.isFinite(value) ? Math.trunc(value) : fallback;
}

function checked(formData: FormData, key: string): boolean {
  const value = formData.get(key);

  return value === "1" || value === "on" || value === "true";
}

/** Redirect dengan pesan singkat (dipakai aksi tombol). */
function kembaliDenganPesan(
  path: string,
  pesan: string,
  tipe: "pesan" | "galat" = "pesan",
): never {
  redirect(`${path}?${tipe}=${encodeURIComponent(pesan)}`);
}

/* ===========================================================================
 * Keranjang
 * ========================================================================== */

export async function tambahKeKeranjangAction(
  _prevState: StoreFormState,
  formData: FormData,
): Promise<StoreFormState> {
  const productId = integer(formData, "store_product_id");
  const quantity = integer(formData, "quantity", 1);

  if (productId < 1 || quantity < 1) {
    return { ok: false, message: "Jumlah buku tidak valid." };
  }

  const token = await ensureCartToken();

  try {
    const cart = await apiFetch<StoreCart>("/api/v1/store/cart/items", {
      method: "POST",
      headers: { "X-Cart-Token": token },
      body: { store_product_id: productId, quantity },
    });

    revalidatePath("/toko/keranjang");
    revalidatePath("/toko");
    revalidatePath("/toko/katalog");

    return {
      ok: true,
      message: "Buku masuk keranjang.",
      cartCount: cart.count,
    };
  } catch (error) {
    return errorState(error);
  }
}

export async function ubahJumlahAction(formData: FormData): Promise<void> {
  const itemId = integer(formData, "item_id");
  const quantity = integer(formData, "quantity", 1);

  try {
    await apiFetch(`/api/v1/store/cart/items/${itemId}`, {
      method: quantity < 1 ? "DELETE" : "PATCH",
      headers: await cartTokenHeader(),
      body: quantity < 1 ? undefined : { quantity },
    });
  } catch (error) {
    const state = errorState(error);
    kembaliDenganPesan("/toko/keranjang", state.message, "galat");
  }

  revalidatePath("/toko/keranjang");
  redirect("/toko/keranjang");
}

export async function hapusItemKeranjangAction(
  formData: FormData,
): Promise<void> {
  const itemId = integer(formData, "item_id");

  try {
    await apiFetch(`/api/v1/store/cart/items/${itemId}`, {
      method: "DELETE",
      headers: await cartTokenHeader(),
    });
  } catch (error) {
    const state = errorState(error);
    kembaliDenganPesan("/toko/keranjang", state.message, "galat");
  }

  revalidatePath("/toko/keranjang");
  redirect("/toko/keranjang");
}

export async function kosongkanKeranjangAction(): Promise<void> {
  try {
    await apiFetch("/api/v1/store/cart", {
      method: "DELETE",
      headers: await cartTokenHeader(),
    });
  } catch (error) {
    const state = errorState(error);
    kembaliDenganPesan("/toko/keranjang", state.message, "galat");
  }

  revalidatePath("/toko/keranjang");
  redirect("/toko/keranjang");
}

/* ===========================================================================
 * Checkout & pesanan pembeli
 * ========================================================================== */

export async function checkoutAction(
  _prevState: StoreFormState,
  formData: FormData,
): Promise<StoreFormState> {
  const payload = {
    contact_name: text(formData, "contact_name"),
    contact_email: text(formData, "contact_email"),
    contact_phone: text(formData, "contact_phone"),
    shipping_name: text(formData, "shipping_name"),
    shipping_phone: text(formData, "shipping_phone"),
    shipping_address: text(formData, "shipping_address"),
    shipping_city: text(formData, "shipping_city"),
    shipping_province: text(formData, "shipping_province"),
    shipping_postal_code: nullableText(formData, "shipping_postal_code"),
    shipping_zone_id: integer(formData, "shipping_zone_id"),
    notes: nullableText(formData, "notes"),
  };

  let result: { order: StoreOrder; access_token: string };

  try {
    result = await apiFetch<{ order: StoreOrder; access_token: string }>(
      "/api/v1/store/checkout",
      {
        method: "POST",
        headers: await cartTokenHeader(),
        body: payload,
      },
    );
  } catch (error) {
    return errorState(error);
  }

  revalidatePath("/toko/keranjang");
  revalidatePath("/toko/akun/pesanan");

  redirect(
    `/toko/pesanan/${encodeURIComponent(result.order.order_number)}?token=${encodeURIComponent(result.access_token)}&baru=1`,
  );
}

export async function lacakPesananAction(
  _prevState: StoreFormState,
  formData: FormData,
): Promise<StoreFormState> {
  const orderNumber = text(formData, "order_number");
  const contact = text(formData, "contact");

  if (orderNumber === "" || contact === "") {
    return { ok: false, message: "Isi nomor pesanan dan email/nomor HP." };
  }

  let result: StoreTrackResult;

  try {
    result = await apiFetch<StoreTrackResult>("/api/v1/store/track", {
      method: "POST",
      body: { order_number: orderNumber, contact },
    });
  } catch (error) {
    return errorState(error);
  }

  redirect(
    `/toko/pesanan/${encodeURIComponent(result.order_number)}?token=${encodeURIComponent(result.access_token)}`,
  );
}

export async function unggahBuktiAction(
  _prevState: StoreFormState,
  formData: FormData,
): Promise<StoreFormState> {
  const orderNumber = text(formData, "order_number");
  const token = text(formData, "token");
  const proof = formData.get("proof");

  if (!(proof instanceof File) || proof.size === 0) {
    return { ok: false, message: "Pilih berkas bukti transfer terlebih dahulu." };
  }

  const body = new FormData();
  body.append("proof", proof);

  try {
    await apiFetch(
      `/api/v1/store/orders/${encodeURIComponent(orderNumber)}/payment-proof?token=${encodeURIComponent(token)}`,
      { method: "POST", formData: body },
    );
  } catch (error) {
    return errorState(error);
  }

  revalidatePath(`/toko/pesanan/${orderNumber}`);
  revalidatePath("/admin/toko/pesanan");

  return {
    ok: true,
    message: "Bukti pembayaran terkirim. Admin akan memverifikasi.",
  };
}

export async function batalkanPesananAction(
  _prevState: StoreFormState,
  formData: FormData,
): Promise<StoreFormState> {
  const orderNumber = text(formData, "order_number");
  const token = text(formData, "token");
  const reason = nullableText(formData, "reason");

  try {
    await apiFetch(
      `/api/v1/store/orders/${encodeURIComponent(orderNumber)}/cancel?token=${encodeURIComponent(token)}`,
      { method: "POST", body: { reason } },
    );
  } catch (error) {
    return errorState(error);
  }

  revalidatePath(`/toko/pesanan/${orderNumber}`);
  revalidatePath("/toko/akun/pesanan");

  return { ok: true, message: "Pesanan dibatalkan." };
}

export async function selesaikanPesananAction(
  _prevState: StoreFormState,
  formData: FormData,
): Promise<StoreFormState> {
  const orderNumber = text(formData, "order_number");
  const token = text(formData, "token");

  try {
    await apiFetch(
      `/api/v1/store/orders/${encodeURIComponent(orderNumber)}/complete?token=${encodeURIComponent(token)}`,
      { method: "POST" },
    );
  } catch (error) {
    return errorState(error);
  }

  revalidatePath(`/toko/pesanan/${orderNumber}`);
  revalidatePath("/toko/akun/pesanan");

  return { ok: true, message: "Terima kasih, pesanan ditandai selesai." };
}

/* ===========================================================================
 * Admin — produk
 * ========================================================================== */

export async function simpanProdukAction(
  _prevState: StoreFormState,
  formData: FormData,
): Promise<StoreFormState> {
  const id = integer(formData, "id");
  const editing = id > 0;

  const payload = {
    title: text(formData, "title"),
    subtitle: nullableText(formData, "subtitle"),
    author: text(formData, "author"),
    publisher: text(formData, "publisher"),
    isbn: nullableText(formData, "isbn"),
    category_id: integer(formData, "category_id") || null,
    price: integer(formData, "price"),
    weight_grams: integer(formData, "weight_grams", 300),
    stock: integer(formData, "stock"),
    synopsis: nullableText(formData, "synopsis"),
    is_active: checked(formData, "is_active"),
    is_featured: checked(formData, "is_featured"),
  };

  const slug = text(formData, "slug");

  if (editing && slug !== "") {
    Object.assign(payload, { slug });
  }

  let productId = id;

  try {
    const product = await apiFetch<{ id: number }>(
      editing
        ? `/api/v1/admin/store/products/${id}`
        : "/api/v1/admin/store/products",
      { method: editing ? "PUT" : "POST", body: payload },
    );

    productId = product.id;
  } catch (error) {
    return errorState(error);
  }

  const cover = formData.get("cover");

  if (cover instanceof File && cover.size > 0) {
    const body = new FormData();
    body.append("cover", cover);

    try {
      await apiFetch(`/api/v1/admin/store/products/${productId}/cover`, {
        method: "POST",
        formData: body,
      });
    } catch (error) {
      const state = errorState(error);
      kembaliDenganPesan(
        `/admin/toko/produk/${productId}`,
        `Produk tersimpan, tetapi cover gagal diunggah: ${state.message}`,
        "galat",
      );
    }
  }

  revalidatePath("/admin/toko/produk");
  revalidatePath("/toko");
  revalidatePath("/toko/katalog");

  redirect(
    `/admin/toko/produk/${productId}?pesan=${encodeURIComponent("Produk berhasil disimpan.")}`,
  );
}

export async function hapusProdukAction(formData: FormData): Promise<void> {
  const id = integer(formData, "id");

  try {
    await apiFetch(`/api/v1/admin/store/products/${id}`, { method: "DELETE" });
  } catch (error) {
    const state = errorState(error);
    kembaliDenganPesan("/admin/toko/produk", state.message, "galat");
  }

  revalidatePath("/admin/toko/produk");
  revalidatePath("/toko");
  revalidatePath("/toko/katalog");

  kembaliDenganPesan(
    "/admin/toko/produk",
    "Produk dihapus (atau dinonaktifkan bila sudah pernah dipesan).",
  );
}

/* ===========================================================================
 * Admin — pesanan
 * ========================================================================== */

function adminOrderPath(orderId: number): string {
  return `/admin/toko/pesanan/${orderId}`;
}

function refreshAdminOrders(): void {
  revalidatePath("/admin/toko");
  revalidatePath("/admin/toko/pesanan");
  revalidatePath("/admin/toko/laporan");
}

export async function verifikasiPembayaranAction(
  formData: FormData,
): Promise<void> {
  const id = integer(formData, "id");

  try {
    await apiFetch(`/api/v1/admin/store/orders/${id}/verify-payment`, {
      method: "POST",
    });
  } catch (error) {
    const state = errorState(error);
    kembaliDenganPesan(adminOrderPath(id), state.message, "galat");
  }

  refreshAdminOrders();
  revalidatePath(adminOrderPath(id));
  kembaliDenganPesan(adminOrderPath(id), "Pembayaran diverifikasi.");
}

export async function tolakPembayaranAction(formData: FormData): Promise<void> {
  const id = integer(formData, "id");
  const reason = text(formData, "reason");

  try {
    await apiFetch(`/api/v1/admin/store/orders/${id}/reject-payment`, {
      method: "POST",
      body: { reason },
    });
  } catch (error) {
    const state = errorState(error);
    kembaliDenganPesan(adminOrderPath(id), state.message, "galat");
  }

  refreshAdminOrders();
  revalidatePath(adminOrderPath(id));
  kembaliDenganPesan(adminOrderPath(id), "Bukti pembayaran ditolak.");
}

export async function prosesPesananAction(formData: FormData): Promise<void> {
  const id = integer(formData, "id");

  try {
    await apiFetch(`/api/v1/admin/store/orders/${id}/process`, {
      method: "POST",
    });
  } catch (error) {
    const state = errorState(error);
    kembaliDenganPesan(adminOrderPath(id), state.message, "galat");
  }

  refreshAdminOrders();
  revalidatePath(adminOrderPath(id));
  kembaliDenganPesan(adminOrderPath(id), "Pesanan mulai diproses.");
}

export async function kirimPesananAction(formData: FormData): Promise<void> {
  const id = integer(formData, "id");

  try {
    await apiFetch(`/api/v1/admin/store/orders/${id}/ship`, {
      method: "POST",
      body: {
        courier: text(formData, "courier"),
        service: nullableText(formData, "service"),
        tracking_number: text(formData, "tracking_number"),
        note: nullableText(formData, "note"),
      },
    });
  } catch (error) {
    const state = errorState(error);
    kembaliDenganPesan(adminOrderPath(id), state.message, "galat");
  }

  refreshAdminOrders();
  revalidatePath(adminOrderPath(id));
  kembaliDenganPesan(adminOrderPath(id), "Pesanan ditandai dikirim.");
}

export async function selesaikanPesananAdminAction(
  formData: FormData,
): Promise<void> {
  const id = integer(formData, "id");

  try {
    await apiFetch(`/api/v1/admin/store/orders/${id}/complete`, {
      method: "POST",
    });
  } catch (error) {
    const state = errorState(error);
    kembaliDenganPesan(adminOrderPath(id), state.message, "galat");
  }

  refreshAdminOrders();
  revalidatePath(adminOrderPath(id));
  kembaliDenganPesan(adminOrderPath(id), "Pesanan ditandai selesai.");
}

export async function batalkanPesananAdminAction(
  formData: FormData,
): Promise<void> {
  const id = integer(formData, "id");
  const reason = text(formData, "reason");

  try {
    await apiFetch(`/api/v1/admin/store/orders/${id}/cancel`, {
      method: "POST",
      body: { reason },
    });
  } catch (error) {
    const state = errorState(error);
    kembaliDenganPesan(adminOrderPath(id), state.message, "galat");
  }

  refreshAdminOrders();
  revalidatePath(adminOrderPath(id));
  kembaliDenganPesan(adminOrderPath(id), "Pesanan dibatalkan & stok dikembalikan.");
}

/* ===========================================================================
 * Admin — zona ongkir
 * ========================================================================== */

export async function tambahZonaAction(
  _prevState: StoreFormState,
  formData: FormData,
): Promise<StoreFormState> {
  const payload = {
    name: text(formData, "name"),
    cost: integer(formData, "cost"),
    free_min_total:
      integer(formData, "free_min_total") > 0
        ? integer(formData, "free_min_total")
        : null,
    is_active: checked(formData, "is_active"),
    sort_order: integer(formData, "sort_order"),
  };

  try {
    await apiFetch<StoreShippingZone>("/api/v1/admin/store/shipping-zones", {
      method: "POST",
      body: payload,
    });
  } catch (error) {
    return errorState(error);
  }

  revalidatePath("/admin/toko/ongkir");
  revalidatePath("/toko/checkout");

  return { ok: true, message: "Zona ongkir berhasil ditambahkan." };
}

export async function ubahZonaAction(formData: FormData): Promise<void> {
  const id = integer(formData, "id");

  try {
    await apiFetch(`/api/v1/admin/store/shipping-zones/${id}`, {
      method: "PUT",
      body: {
        name: text(formData, "name"),
        cost: integer(formData, "cost"),
        free_min_total:
          integer(formData, "free_min_total") > 0
            ? integer(formData, "free_min_total")
            : null,
        is_active: checked(formData, "is_active"),
        sort_order: integer(formData, "sort_order"),
      },
    });
  } catch (error) {
    const state = errorState(error);
    kembaliDenganPesan("/admin/toko/ongkir", state.message, "galat");
  }

  revalidatePath("/admin/toko/ongkir");
  revalidatePath("/toko/checkout");
  kembaliDenganPesan("/admin/toko/ongkir", "Zona ongkir diperbarui.");
}

export async function hapusZonaAction(formData: FormData): Promise<void> {
  const id = integer(formData, "id");

  try {
    await apiFetch(`/api/v1/admin/store/shipping-zones/${id}`, {
      method: "DELETE",
    });
  } catch (error) {
    const state = errorState(error);
    kembaliDenganPesan("/admin/toko/ongkir", state.message, "galat");
  }

  revalidatePath("/admin/toko/ongkir");
  revalidatePath("/toko/checkout");
  kembaliDenganPesan("/admin/toko/ongkir", "Zona ongkir dihapus.");
}
