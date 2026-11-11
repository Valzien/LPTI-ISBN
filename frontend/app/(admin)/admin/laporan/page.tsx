import { Download, FileText } from "lucide-react";
import Link from "next/link";

import {
  ADMIN_SELECT_CLASS,
  AdminPageHeader,
  Panel,
  StatGrid,
  StatTile,
} from "@/components/admin/admin-ui";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { formatTanggal, formatWaktu } from "@/lib/format";
import { STATUS_META, STATUS_ORDER } from "@/lib/status";
import type { ReportSummary, SubmissionStatus } from "@/lib/types";

export const metadata = { title: "Laporan ISBN" };

/**
 * Laporan pengajuan (Tahap 7, master prompt §5.9) — ringkasan dari
 * GET /api/v1/admin/reports/submissions dan ekspor CSV aman melalui proxy BFF.
 */
export default async function LaporanAdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();

  const sp = await searchParams;

  const ambil = (key: string): string => {
    const nilai = sp[key];

    return typeof nilai === "string" ? nilai.trim() : "";
  };

  const statusMentah = ambil("status");
  const status = (STATUS_ORDER as readonly string[]).includes(statusMentah)
    ? (statusMentah as SubmissionStatus)
    : null;
  const dateFrom = ambil("date_from");
  const dateTo = ambil("date_to");

  // Rentang terbalik dicegah di UI agar backend tidak membalas 422.
  const rentangSalah = Boolean(dateFrom && dateTo && dateTo < dateFrom);

  const query = new URLSearchParams();

  if (status) query.set("status", status);
  if (dateFrom && !rentangSalah) query.set("date_from", dateFrom);
  if (dateTo && !rentangSalah) query.set("date_to", dateTo);

  const qs = query.toString();

  const ringkasan = await apiFetch<ReportSummary>(
    `/api/v1/admin/reports/submissions${qs ? `?${qs}` : ""}`,
  );

  const tautanCsv = `/api/admin/reports/submissions-csv${qs ? `?${qs}` : ""}`;

  const adaFilter = Boolean(status || dateFrom || dateTo);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Laporan ISBN"
        description="Ringkasan pengajuan berdasarkan status dan rentang tanggal, serta ekspor CSV untuk kebutuhan pelaporan."
        meta={`Dihitung ${formatWaktu(ringkasan.generated_at)}`}
        actions={
          <Button render={<a href={tautanCsv} />}>
            <Download />
            Unduh CSV
          </Button>
        }
      />

      {rentangSalah ? (
        <Alert variant="destructive">
          <AlertDescription>
            Tanggal akhir tidak boleh sebelum tanggal awal — filter tanggal
            diabaikan. Perbaiki rentang lalu terapkan kembali.
          </AlertDescription>
        </Alert>
      ) : null}

      <Panel title="Filter laporan" bodyClassName="p-3 sm:p-4">
        <form
          method="get"
          action="/admin/laporan"
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto_auto] lg:items-end"
        >
          <div className="space-y-1">
            <Label htmlFor="status">Status</Label>
            <select
              id="status"
              name="status"
              defaultValue={status ?? ""}
              className={ADMIN_SELECT_CLASS}
            >
              <option value="">Semua status</option>
              {STATUS_ORDER.map((value) => (
                <option key={value} value={value}>
                  {STATUS_META[value].label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <Label htmlFor="date_from">Tanggal dari</Label>
            <Input
              id="date_from"
              name="date_from"
              type="date"
              defaultValue={dateFrom}
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="date_to">Tanggal sampai</Label>
            <Input
              id="date_to"
              name="date_to"
              type="date"
              defaultValue={dateTo}
            />
          </div>

          <Button type="submit" size="sm">
            Terapkan
          </Button>
          <Button
            render={<Link href="/admin/laporan" />}
            variant="outline"
            size="sm"
          >
            Reset
          </Button>
        </form>
      </Panel>

      <StatGrid className="lg:grid-cols-3">
        <StatTile
          label="Total pengajuan"
          value={ringkasan.total}
          accent="blue"
        />
        <StatTile
          label="Status terpilih"
          value={
            <span className="text-base leading-tight">
              {status ? STATUS_META[status].label : "Semua status"}
            </span>
          }
        />
        <StatTile
          label="Rentang tanggal"
          value={
            <span className="text-base leading-tight">
              {adaFilter && (dateFrom || dateTo)
                ? `${dateFrom ? formatTanggal(dateFrom) : "awal"} — ${
                    dateTo ? formatTanggal(dateTo) : "sekarang"
                  }`
                : "Semua waktu"}
            </span>
          }
        />
      </StatGrid>

      <Panel
        title="Sebaran per status"
        description={`Dihitung langsung dari database pada ${formatWaktu(
          ringkasan.generated_at,
        )}.`}
        bodyClassName="p-0"
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Jumlah</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ringkasan.by_status.map((item) => (
              <TableRow key={item.status}>
                <TableCell>{item.label}</TableCell>
                <TableCell className="text-right font-mono text-sm font-semibold tabular-nums">
                  {item.total}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Panel>

      <Panel title="Isi ekspor CSV">
        <div className="flex flex-wrap items-start gap-2 text-sm leading-relaxed text-muted-foreground">
          <FileText aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span className="max-w-[75ch]">
            Kolom: nomor pengajuan, judul, subjudul, penulis utama, penerbit,
            nama pemohon, status, ISBN (bila sudah dicatat), tanggal dibuat, dan
            diperbarui. Ekspor tidak memuat email, catatan internal, maupun URL
            dokumen privat. Ekspor mengikuti filter di atas dan setiap ekspor
            tercatat pada log audit (aksi &quot;Ekspor laporan CSV&quot;).
          </span>
        </div>
      </Panel>
    </div>
  );
}
