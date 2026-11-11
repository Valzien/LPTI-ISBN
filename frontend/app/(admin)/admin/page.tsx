import { FileText } from "lucide-react";
import Link from "next/link";

import {
  AdminEmptyState,
  AdminPageHeader,
  Panel,
} from "@/components/admin/admin-ui";
import { StatCards } from "@/components/admin/stat-cards";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { formatTanggalPendek } from "@/lib/format";
import type { AdminDashboardStats } from "@/lib/types";

export const metadata = { title: "Ringkasan ISBN" };

/**
 * Dashboard admin (Tahap 6, master prompt §5.6): statistik terhitung dari
 * database lewat GET /api/v1/admin/dashboard + tabel pengajuan terbaru.
 */
export default async function DashboardAdminPage() {
  await requireAdmin();

  const stats = await apiFetch<AdminDashboardStats>("/api/v1/admin/dashboard");

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Ringkasan"
        description="Ringkasan pengajuan masuk dan antrean verifikasi ISBN. Angka di bawah dihitung langsung dari database."
        meta={`Meja 01 · ${stats.total} pengajuan tercatat · ${stats.needs_check} menunggu pemeriksaan`}
        actions={
          <Button render={<Link href="/admin/pengajuan" />}>
            <FileText />
            Lihat semua pengajuan
          </Button>
        }
      />

      <StatCards stats={stats} />

      <section aria-label="Sebaran status" className="space-y-3">
        <h2 className="font-heading text-base font-semibold tracking-[-0.01em]">
          Sebaran status
        </h2>
        <div className="grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-4">
          {stats.by_status.map((item) => (
            <div key={item.status} className="bg-sheet px-3 py-3">
              <p className="text-xs leading-relaxed text-muted-foreground">
                {item.label}
              </p>
              <p className="mt-1 font-mono text-sm font-semibold tabular-nums">
                {item.total}
              </p>
            </div>
          ))}
        </div>
      </section>

      <Panel
        title="Pengajuan terbaru"
        description="Sepuluh pengajuan paling baru — klik untuk membuka halaman verifikasi."
        bodyClassName="p-0"
      >
        {stats.recent.length === 0 ? (
          <div className="p-4">
            <AdminEmptyState
              title="Belum ada pengajuan masuk."
              description="Pengajuan dari pemohon akan tampil di sini begitu dikirim."
            />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nomor pengajuan</TableHead>
                <TableHead>Judul buku</TableHead>
                <TableHead className="hidden sm:table-cell">Pemohon</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden sm:table-cell">
                  Diperbarui
                </TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stats.recent.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-mono text-xs">
                    {item.submission_number}
                  </TableCell>
                  <TableCell className="font-medium">{item.title}</TableCell>
                  <TableCell className="hidden text-muted-foreground sm:table-cell">
                    {item.user?.name ?? "—"}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={item.status} />
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground sm:table-cell">
                    {formatTanggalPendek(item.updated_at)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      render={<Link href={`/admin/pengajuan/${item.id}`} />}
                      variant="outline"
                      size="sm"
                    >
                      Periksa
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Panel>
    </div>
  );
}
