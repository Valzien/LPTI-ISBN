import { StatGrid, StatTile } from "@/components/admin/admin-ui";
import type { AdminDashboardStats } from "@/lib/types";

/**
 * Kartu ringkasan dashboard admin (master prompt §5.6) —
 * seluruh angka dihitung dari database lewat GET /admin/dashboard.
 */
export function StatCards({ stats }: { stats: AdminDashboardStats }) {
  const kartu = [
    { label: "Total Pengajuan", nilai: stats.total, accent: "ink" as const },
    { label: "Perlu Diperiksa", nilai: stats.needs_check, accent: "red" as const },
    { label: "Dalam Verifikasi", nilai: stats.under_review, accent: "blue" as const },
    { label: "Perlu Revisi", nilai: stats.needs_revision, accent: "red" as const },
    { label: "Selesai", nilai: stats.finished, accent: "ink" as const },
  ];

  return (
    <StatGrid>
      {kartu.map((item) => (
        <StatTile
          key={item.label}
          label={item.label}
          value={item.nilai}
          accent={item.accent}
        />
      ))}
    </StatGrid>
  );
}
