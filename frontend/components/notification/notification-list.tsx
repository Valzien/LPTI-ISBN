import { CheckCheck } from "lucide-react";
import Link from "next/link";

import { AdminEmptyState } from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/lib/actions";
import { formatWaktu } from "@/lib/format";
import type { AppNotification } from "@/lib/types";

interface NotificationListProps {
  items: AppNotification[];
  /** Basis tautan detail pengajuan: `/pengajuan` atau `/admin/pengajuan`. */
  basePath: string;
}

/**
 * Daftar notifikasi dalam aplikasi (Tahap 7, master prompt §5.8) —
 * server component dengan form Server Action agar tetap berfungsi tanpa JS.
 */
export function NotificationList({ items, basePath }: NotificationListProps) {
  const adaBelumDibaca = items.some((item) => !item.is_read);

  return (
    <div className="space-y-3">
      {adaBelumDibaca ? (
        <form
          action={markAllNotificationsReadAction}
          className="flex justify-end"
        >
          <Button type="submit" variant="outline" size="sm">
            <CheckCheck />
            Tandai semua dibaca
          </Button>
        </form>
      ) : null}

      {items.length === 0 ? (
        <AdminEmptyState
          title="Belum ada notifikasi."
          description="Perubahan status pengajuan akan tampil di sini."
        />
      ) : (
        <ul className="divide-y divide-border border border-border bg-sheet">
          {items.map((item) => (
            <li
              key={item.id}
              className={item.is_read ? "p-4" : "bg-press-blue/[0.04] p-4"}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                    {item.title ?? "Notifikasi"}
                    {!item.is_read ? (
                      <span className="border border-press-blue bg-press-blue px-1.5 py-0.5 font-mono text-[0.6875rem] leading-none font-semibold tracking-[0.08em] text-white uppercase">
                        Baru
                      </span>
                    ) : null}
                  </p>
                  <p className="max-w-[75ch] text-sm leading-relaxed text-muted-foreground">
                    {item.message}
                  </p>
                  <p className="font-mono text-xs tracking-[0.04em] text-muted-foreground">
                    {item.submission_number
                      ? `${item.submission_number} — `
                      : ""}
                    {formatWaktu(item.created_at)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {item.submission_id ? (
                    <Button
                      render={
                        <Link href={`${basePath}/${item.submission_id}`} />
                      }
                      variant="outline"
                      size="sm"
                    >
                      Lihat pengajuan
                    </Button>
                  ) : null}
                  {!item.is_read ? (
                    <form action={markNotificationReadAction}>
                      <input type="hidden" name="id" value={item.id} />
                      <Button type="submit" variant="ghost" size="sm">
                        Tandai dibaca
                      </Button>
                    </form>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
