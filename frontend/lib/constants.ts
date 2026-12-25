/**
 * Konstanta lintas-modul yang AMAN dipakai di sisi mana pun
 * (Server Components, Route Handlers, dan proxy.ts) — sengaja tidak
 * mengimpor "server-only".
 */

/** Nama cookie httpOnly penyimpan token Sanctum (hanya dibaca/ditulis server). */
export const TOKEN_COOKIE = "lpti_isbn_token";

/** Label pilihan jenis pemohon (nilai → tulisan yang tampil). */
export const APPLICANT_TYPES = {
  author: "Penulis",
  publisher_rep: "Perwakilan Penerbit",
};
