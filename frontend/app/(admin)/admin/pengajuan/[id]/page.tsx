import Link from "next/link";
import { notFound } from "next/navigation";

import {
  AdminPageHeader,
  Panel,
} from "@/components/admin/admin-ui";
import { DocumentViewer } from "@/components/admin/document-viewer";
import { VerificationPanel } from "@/components/admin/verification-panel";
import { VerificationWizard } from "@/components/admin/verification-wizard";
import { StatusBadge } from "@/components/status-badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { HistoryTimeline } from "@/components/submission/history-timeline";
import { apiFetch, ApiError } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { formatTanggal } from "@/lib/format";
import type { BookSubmission, DocumentRequirement } from "@/lib/types";

export const metadata = { title: "Detail Verifikasi" };

/** Pasangan label–nilai untuk ringkasan data. */
function Baris({ label, value }: { label: string; value: string | null }) {
  if (!value) {
    return null;
  }

  return (
    <div>
      <dt className="text-xs leading-relaxed text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-0.5 text-sm leading-relaxed">{value}</dd>
    </div>
  );
}

/** Pesan sukses per flag query string setelah aksi verifikasi berhasil. */
const PESAN_FLAG: Record<string, string> = {
  review: "Pengajuan masuk dalam pemeriksaan.",
  revisi:
    "Permintaan revisi terkirim — catatan dilihat pemohon pada halaman pengajuannya.",
  disetujui:
    "Pengajuan disetujui untuk diproses — ini belum berarti nomor ISBN resmi terbit.",
  perpusnas:
    "Pengajuan ke Perpusnas tercatat dan pemohon sudah diberi tahu.",
  ditolak: "Pengajuan ditolak — alasan tercatat di histori status.",
  isbn: "Nomor ISBN berhasil dicatat pada pengajuan ini.",
};

/**
 * Detail pengajuan untuk verifikasi admin (Tahap 6): data buku, profil
 * pemohon, dokumen + pemeriksaannya, aksi transisi status, dan histori.
 */
export default async function DetailVerifikasiAdminPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();

  const { id } = await params;

  if (!/^\d+$/.test(id)) {
    notFound();
  }

  const sp = await searchParams;
  const flag = Object.keys(PESAN_FLAG).find((key) => sp[key] === "1");

  let submission: BookSubmission;
  let requirements: DocumentRequirement[] = [];

  try {
    submission = await apiFetch<BookSubmission>(
      `/api/v1/admin/submissions/${id}`,
    );

    if (submission.status === "under_review") {
      requirements = await apiFetch<DocumentRequirement[]>(
        "/api/v1/document-requirements",
      );
    }
  } catch (error) {
    // Pengajuan tidak ada — tampilan 404 (admin boleh melihat semua
    // pengajuan yang valid, jadi hanya 404 nyata yang di-surface).
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }

    throw error;
  }

  const documents = submission.documents ?? [];
  const histories = submission.status_histories ?? [];
  const pemohon = submission.user ?? null;
  const belumDiperiksa = ["draft", "submitted", "resubmitted"].includes(
    submission.status,
  );

  const dataBuku = (
    <>
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Baris
          label="Jenis Karya"
          value={submission.work_type_label ?? "Belum diisi (pengajuan lama)"}
        />
        <Baris
          label="Disebarluaskan untuk Umum"
          value={submission.is_public ? "Ya" : null}
        />
        <Baris label="Penulis Utama" value={submission.main_author} />
        <Baris
          label="Penulis Tambahan"
          value={submission.additional_authors}
        />
        <Baris label="Penerbit" value={submission.publisher_name} />
        <Baris label="Bahasa" value={submission.language} />
        <Baris label="Format Terbitan" value={submission.publication_format} />
        <Baris
          label="Tahun Terbit Terencana"
          value={
            submission.planned_publication_year
              ? String(submission.planned_publication_year)
              : null
          }
        />
        <Baris label="Edisi" value={submission.edition} />
        <Baris label="Editor" value={submission.editor} />
        <Baris label="Penerjemah" value={submission.translator} />
        <Baris
          label="Jumlah Halaman"
          value={submission.page_count ? String(submission.page_count) : null}
        />
        <Baris label="Ukuran Buku" value={submission.book_size} />
        <Baris
          label="Diajukan ke Perpusnas"
          value={
            submission.perpusnas_submitted_at
              ? formatTanggal(submission.perpusnas_submitted_at)
              : null
          }
        />
        <Baris
          label="Nomor Referensi Perpusnas"
          value={submission.perpusnas_reference}
        />
        <Baris label="ISBN Dicatat" value={submission.isbn_number} />
        <Baris
          label="Tanggal Penetapan ISBN"
          value={
            submission.isbn_assigned_at
              ? formatTanggal(submission.isbn_assigned_at)
              : null
          }
        />
        <Baris label="Sumber ISBN" value={submission.isbn_source_note} />
      </dl>

      {submission.synopsis ? (
        <div className="mt-5 border-t border-border pt-4">
          <p className="text-xs font-medium text-muted-foreground">
            Sinopsis
          </p>
          <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line">
            {submission.synopsis}
          </p>
        </div>
      ) : null}

      {submission.notes ? (
        <div className="mt-5 border-t border-border pt-4">
          <p className="text-xs font-medium text-muted-foreground">
            Catatan untuk verifikator
          </p>
          <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line">
            {submission.notes}
          </p>
        </div>
      ) : null}
    </>
  );

  const profilPemohon = (
    <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Baris label="Nama" value={pemohon?.name ?? null} />
      <Baris label="Email" value={pemohon?.email ?? null} />
      <Baris label="Telepon" value={pemohon?.phone ?? null} />
      <Baris
        label="Jenis Pemohon"
        value={pemohon?.applicant_type_label ?? null}
      />
      <Baris label="Nama Penerbit" value={pemohon?.publisher_name ?? null} />
      <Baris label="Alamat" value={pemohon?.address ?? null} />
    </dl>
  );

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={`${submission.title}${
          submission.subtitle ? ` — ${submission.subtitle}` : ""
        }`}
        description={`Pengajuan oleh ${pemohon?.name ?? "—"}${
          pemohon ? ` (${pemohon.email})` : ""
        }. Dibuat ${formatTanggal(submission.created_at)}, diperbarui ${formatTanggal(
          submission.updated_at,
        )}.`}
        meta={`${submission.submission_number} · Meja ISBN`}
        actions={
          <>
            <StatusBadge status={submission.status} />
            <Button
              variant="outline"
              size="sm"
              render={<Link href="/admin/pengajuan" />}
            >
              Kembali ke daftar
            </Button>
          </>
        }
      />

      {flag ? (
        <Alert>
          <AlertDescription>{PESAN_FLAG[flag]}</AlertDescription>
        </Alert>
      ) : null}

      {submission.status === "under_review" ? (
        <VerificationWizard
          submissionId={submission.id}
          dataBuku={dataBuku}
          profilPemohon={profilPemohon}
          requirements={requirements}
          documents={documents}
        />
      ) : (
        <>
          <VerificationPanel
            submissionId={submission.id}
            status={submission.status}
          />

          <Panel title="Data buku">{dataBuku}</Panel>

          <Panel
            title="Profil pemohon"
            description="Data akun pemohon pengajuan ini."
          >
            {profilPemohon}
          </Panel>

          <Panel
            title="Dokumen persyaratan"
            description="Unduhan dokumen bersifat privat dan tercatat dalam log audit."
          >
            {belumDiperiksa ? (
              <p className="text-sm text-muted-foreground">
                Dokumen ditampilkan satu per satu setelah verifikasi dimulai.
              </p>
            ) : documents.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Belum ada dokumen yang diunggah untuk pengajuan ini.
              </p>
            ) : (
              <DocumentViewer
                submissionId={submission.id}
                documents={documents}
              />
            )}
          </Panel>
        </>
      )}

      <Panel
        title="Histori status"
        description="Riwayat seluruh perubahan status pengajuan ini — termasuk catatan revisi dan alasan penolakan."
      >
        <HistoryTimeline histories={histories} />
      </Panel>
    </div>
  );
}
