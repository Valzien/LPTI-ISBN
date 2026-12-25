"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { apiFetch, TOKEN_COOKIE } from "./api";
import { requireAuth } from "./auth";
import type { User } from "./types";

/** State standar untuk form berbasis Server Actions. */
export interface FormState {
  ok: boolean;
  message: string;
  errors?: Record<string, string[]>;
  fieldErrors?: Record<string, string[] | undefined>;
}

/** Alias: form autentikasi & profil (Tahap 4). */
export type AuthFormState = FormState;

const EMPTY_STATE: AuthFormState = { ok: false, message: "" };

/** Simpan token sesi ke cookie httpOnly (hanya dari Server Action). */
async function simpanTokenSesi(token: string): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.set(TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 hari
  });
}

/** Hapus cookie sesi (bila masih ada). */
async function hapusCookieSesi(): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.set(TOKEN_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

function tujuanBerdasarkanRole(user: User): string {
  return user.role === "admin" || user.role === "super_admin"
    ? "/admin/toko"
    : "/toko/akun/pesanan";
}

/** Server Action: login, simpan token ke cookie httpOnly, lalu redirect. */
export async function loginAction(
  _prevState: AuthFormState | null,
  formData: FormData,
): Promise<AuthFormState> {
  const email = formData.get("email")?.toString().trim() ?? "";
  const password = formData.get("password")?.toString() ?? "";

  if (!email || !password) {
    return {
      ...EMPTY_STATE,
      message: "Email dan password wajib diisi.",
      fieldErrors: {
        email: !email ? ["Email wajib diisi."] : undefined,
        password: !password ? ["Password wajib diisi."] : undefined,
      },
    };
  }

  try {
    const data = await apiFetch<{ token: string; user: User }>(
      "/api/v1/login",
      {
        method: "POST",
        body: { email, password },
        auth: false,
      },
    );

    await simpanTokenSesi(data.token);

    // Hanya ikuti redirect internal yang valid (mencegah open redirect).
    const tujuan = formData.get("redirect")?.toString() ?? "";
    const aman =
      tujuan.startsWith("/") && !tujuan.startsWith("//") && !tujuan.includes(":");

    redirect(aman ? tujuan : tujuanBerdasarkanRole(data.user));
  } catch (error) {
    const err = error as {
      status?: number;
      message?: string;
      errors?: Record<string, string[]>;
    };

    // redirect() melempar error khusus — jangan tangkap sebagai kegagalan login.
    if (err.message === "NEXT_REDIRECT") {
      throw error;
    }

    if (err.status === 401) {
      return { ...EMPTY_STATE, message: "Email atau password salah." };
    }

    return {
      ...EMPTY_STATE,
      message: err.message || "Terjadi kesalahan saat login.",
      errors: err.errors,
      fieldErrors: err.errors,
    };
  }

  return EMPTY_STATE;
}

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  phone: string;
  /** Wajib di backend bersama; akun pembeli memakai nilai bawaan. */
  applicant_type: "author";
  address: string;
}

/** Server Action: registrasi pembeli, simpan sesi, lalu ke riwayat pesanan. */
export async function registerAction(
  _prevState: AuthFormState | null,
  formData: FormData,
): Promise<AuthFormState> {
  const payload: RegisterPayload = {
    name: formData.get("name")?.toString().trim() ?? "",
    email: formData.get("email")?.toString().trim() ?? "",
    password: formData.get("password")?.toString() ?? "",
    password_confirmation:
      formData.get("password_confirmation")?.toString() ?? "",
    phone: formData.get("phone")?.toString().trim() ?? "",
    applicant_type: "author",
    address: formData.get("address")?.toString().trim() ?? "",
  };

  if (!payload.name || !payload.email || !payload.password) {
    return {
      ...EMPTY_STATE,
      message: "Nama, email, dan password wajib diisi.",
      fieldErrors: {
        name: !payload.name ? ["Nama lengkap wajib diisi."] : undefined,
        email: !payload.email ? ["Email wajib diisi."] : undefined,
        password: !payload.password ? ["Password wajib diisi."] : undefined,
      },
    };
  }

  try {
    const data = await apiFetch<{ token: string; user: User }>(
      "/api/v1/register",
      {
        method: "POST",
        body: payload,
        auth: false,
      },
    );

    await simpanTokenSesi(data.token);
    redirect("/toko/akun/pesanan");
  } catch (error) {
    const err = error as {
      status?: number;
      message?: string;
      errors?: Record<string, string[]>;
    };

    if (err.message === "NEXT_REDIRECT") {
      throw error;
    }

    return {
      ...EMPTY_STATE,
      message: err.message || "Terjadi kesalahan saat registrasi.",
      errors: err.errors,
      fieldErrors: err.errors,
    };
  }

  return EMPTY_STATE;
}

interface UpdateProfilePayload {
  name: string;
  phone: string;
  address: string;
}

/** Server Action: perbarui profil admin yang sedang masuk (PUT /api/v1/me). */
export async function updateProfileAction(
  _prevState: AuthFormState | null,
  formData: FormData,
): Promise<AuthFormState> {
  const payload: UpdateProfilePayload = {
    name: formData.get("name")?.toString().trim() ?? "",
    phone: formData.get("phone")?.toString().trim() ?? "",
    address: formData.get("address")?.toString().trim() ?? "",
  };

  if (!payload.name) {
    return {
      ...EMPTY_STATE,
      message: "Nama lengkap wajib diisi.",
      fieldErrors: { name: ["Nama lengkap wajib diisi."] },
    };
  }

  try {
    await apiFetch<User>("/api/v1/me", {
      method: "PUT",
      body: payload,
    });

    redirect("/admin/profil?success=1");
  } catch (error) {
    const err = error as {
      status?: number;
      message?: string;
      errors?: Record<string, string[]>;
    };

    if (err.message === "NEXT_REDIRECT") {
      throw error;
    }

    if (err.status === 401) {
      await hapusCookieSesi();
      redirect("/masuk");
    }

    return {
      ...EMPTY_STATE,
      message: err.message || "Gagal memperbarui profil.",
      errors: err.errors,
      fieldErrors: err.errors,
    };
  }

  return EMPTY_STATE;
}

/** Server Action: logout — revoke token di backend + hapus cookie sesi. */
export async function logoutAction(): Promise<void> {
  try {
    await apiFetch("/api/v1/logout", { method: "POST" });
  } catch {
    // Token mungkin sudah tidak valid — cookie tetap dibersihkan.
  } finally {
    await hapusCookieSesi();
  }

  redirect("/masuk");
}

/**
 * Pemetaan error umum: NEXT_REDIRECT diteruskan,
 * sesi kedaluwarsa (401) dibersihkan + ke halaman login, selebihnya
 * menjadi pesan state form (Bahasa Indonesia dari backend).
 */
async function stateDariError(
  error: unknown,
  pesanDefault: string,
): Promise<FormState> {
  const err = error as {
    status?: number;
    message?: string;
    errors?: Record<string, string[]>;
  };

  if (err.message === "NEXT_REDIRECT") {
    throw error;
  }

  if (err.status === 401) {
    await hapusCookieSesi();
    redirect("/masuk");
  }

  return {
    ok: false,
    message: err.message || pesanDefault,
    errors: err.errors,
    fieldErrors: err.errors,
  };
}

/* ===========================================================================
 * Notifikasi
 * ========================================================================== */

/** Server Action: tandai satu notifikasi milik sendiri sudah dibaca. */
export async function markNotificationReadAction(
  formData: FormData,
): Promise<void> {
  await requireAuth();

  const id = formData.get("id")?.toString() ?? "";

  if (!id) {
    return;
  }

  try {
    await apiFetch(`/api/v1/notifications/${encodeURIComponent(id)}/read`, {
      method: "PATCH",
    });
  } catch (error) {
    await stateDariError(error, "Gagal menandai notifikasi sudah dibaca.");

    return;
  }

  revalidatePath("/admin/notifikasi");
  revalidatePath("/admin/toko");
}

/** Server Action: tandai seluruh notifikasi milik sendiri sudah dibaca. */
export async function markAllNotificationsReadAction(): Promise<void> {
  await requireAuth();

  try {
    await apiFetch("/api/v1/notifications/read-all", { method: "PATCH" });
  } catch (error) {
    await stateDariError(error, "Gagal menandai semua notifikasi.");

    return;
  }

  revalidatePath("/admin/notifikasi");
  revalidatePath("/admin/toko");
}
