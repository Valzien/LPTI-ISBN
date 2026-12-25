import { apiFetchWithMeta } from "@/lib/api";
import type { AppNotification } from "@/lib/types";

/** Jumlah notifikasi belum dibaca (0 bila backend tidak terjangkau). */
export async function jumlahNotifikasiBelumDibaca(): Promise<number> {
  try {
    const { meta } = await apiFetchWithMeta<AppNotification[]>(
      "/api/v1/notifications?unread=1",
    );

    return meta.total;
  } catch {
    return 0;
  }
}
