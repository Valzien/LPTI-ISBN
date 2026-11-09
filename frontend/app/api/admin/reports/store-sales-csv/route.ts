import { NextResponse } from "next/server";

import { apiRawFetch, getToken } from "@/lib/api";

/**
 * Proxy ekspor CSV laporan penjualan toko.
 * Token sesi admin dibaca dari cookie httpOnly (browser tidak pernah
 * melihatnya); backend tetap memvalidasi role admin.
 */
export async function GET(request: Request) {
  const token = await getToken();

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Sesi berakhir. Silakan masuk kembali." },
      { status: 401 },
    );
  }

  const qs = new URL(request.url).searchParams.toString();

  let upstream: Response;

  try {
    upstream = await apiRawFetch(
      `/api/v1/admin/store/reports/sales.csv${qs ? `?${qs}` : ""}`,
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Tidak dapat terhubung ke server API laporan." },
      { status: 502 },
    );
  }

  if (!upstream.ok) {
    const text = await upstream.text();

    return new NextResponse(text, {
      status: upstream.status,
      headers: { "Content-Type": "application/json" },
    });
  }

  const headers = new Headers({
    "Content-Type":
      upstream.headers.get("content-type") ?? "text/csv; charset=UTF-8",
    "Content-Disposition":
      upstream.headers.get("content-disposition") ??
      "attachment; filename=penjualan-toko.csv",
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "private, no-store",
  });

  return new NextResponse(upstream.body, { status: 200, headers });
}
