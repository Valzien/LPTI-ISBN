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
  /** Basis tautan detail pengajuan: `/isbn/pengajuan` atau `/admin/pengajuan`. */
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
        <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
          {items.map((item) => (
            <li
              key={item.id}
              className={item.is_read ? "p-4" : "bg-accent/40 p-4"}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                    {item.title ?? "Notifikasi"}
                    {!item.is_read ? (
                      <span className="rounded-md bg-accent px-1.5 py-0.5 text-xs leading-none font-medium text-accent-foreground">
                        Baru
                      </span>
                    ) : null}
                  </p>
                  <p className="max-w-[75ch] text-sm leading-relaxed text-muted-foreground">
                    {item.message}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {item.submission_number ? (
                      <span className="font-mono">
                        {item.submission_number} ·{" "}
                      </span>
                    ) : null}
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
