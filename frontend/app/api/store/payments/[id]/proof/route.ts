import { apiRawFetch } from "@/lib/api";

/**
 * Proxy unduh bukti transfer.
 *
 * Token pembeli diteruskan lewat query; admin memakai cookie sesi (Bearer)
 * yang ditambahkan apiRawFetch. Berkas asli tetap privat di backend.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const token = new URL(request.url).searchParams.get("token");
  const suffix = token ? `?token=${encodeURIComponent(token)}` : "";

  try {
    const response = await apiRawFetch(
      `/api/v1/store/payments/${encodeURIComponent(id)}/proof${suffix}`,
    );

    if (!response.ok) {
      return new Response("Bukti pembayaran tidak ditemukan.", {
        status: response.status,
      });
    }

    const headers = new Headers();
    const contentType = response.headers.get("content-type");
    const disposition = response.headers.get("content-disposition");

    if (contentType) {
      headers.set("Content-Type", contentType);
    }

    if (disposition) {
      headers.set("Content-Disposition", disposition);
    }

    headers.set("Cache-Control", "private, no-store");

    return new Response(response.body, { status: 200, headers });
  } catch {
    return new Response("Gagal mengambil bukti pembayaran.", { status: 502 });
  }
}
