"use client";

import { Download } from "lucide-react";
import { useActionState } from "react";

import { ADMIN_SELECT_CLASS } from "@/components/admin/admin-ui";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  reviewDocumentAction,
  type AdminFormState,
} from "@/lib/actions";
import { formatUkuranFile, formatTanggalPendek } from "@/lib/format";
import type {
  DocumentReviewStatus,
  SubmissionDocument,
} from "@/lib/types";

/** Warna badge hasil pemeriksaan dokumen oleh verifikator. */
const WARNA_REVIEW: Record<DocumentReviewStatus, string> = {
  pending: "border-border text-muted-foreground",
  approved: "border-transparent bg-accent text-accent-foreground",
  rejected: "border-transparent bg-destructive/10 text-destructive",
};

const OPSI_REVIEW: { value: DocumentReviewStatus; label: string }[] = [
  { value: "pending", label: "Menunggu Pemeriksaan" },
  { value: "approved", label: "Disetujui" },
  { value: "rejected", label: "Ditolak" },
];

const kosong: AdminFormState = { ok: false, message: "" };

interface DocumentReviewCardProps {
  document: SubmissionDocument;
  submissionId: number;
}

/**
 * Satu dokumen untuk admin (Tahap 6): unduhan terotorisasi + form hasil
 * pemeriksaan (review_status + catatan admin) via PATCH
 * /admin/documents/{id}/review.
 *
 * Ditampilkan sebagai baris di dalam panel "Dokumen persyaratan" —
 * garis rambut, bukan kartu bersarang.
 */
export function DocumentReviewCard({
  document,
  submissionId,
}: DocumentReviewCardProps) {
  const [state, formAction, pending] = useActionState(
    reviewDocumentAction,
    kosong,
  );

  const catatanError =
    Array.isArray(state.fieldErrors?.admin_note) &&
    state.fieldErrors.admin_note.length > 0
      ? (state.fieldErrors.admin_note[0] as string)
      : null;

  return (
    <article className="border-t border-border pt-4 first:border-t-0 first:pt-0">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p
            className="truncate text-sm font-medium"
            title={document.original_filename}
          >
            {document.original_filename}
          </p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {document.requirement_name ?? "Dokumen persyaratan"} —{" "}
            <span className="font-mono">
              {formatUkuranFile(document.file_size)}
            </span>{" "}
            — {formatTanggalPendek(document.created_at)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Badge
            variant="outline"
            className={WARNA_REVIEW[document.review_status]}
          >
            {document.review_status_label}
          </Badge>
          <Button
            render={
              <a
                href={`/api/admin/documents/${document.id}/download`}
                target="_blank"
                rel="noreferrer"
              />
            }
            variant="outline"
            size="sm"
          >
            <Download />
            Unduh
          </Button>
        </div>
      </div>

      <div className="mt-3">
        {state.message ? (
          <Alert
            variant={state.ok ? "default" : "destructive"}
            className="mb-3"
          >
            <AlertDescription>{state.message}</AlertDescription>
          </Alert>
        ) : null}

        <form action={formAction} className="space-y-3">
          <input type="hidden" name="submission_id" value={submissionId} />
          <input type="hidden" name="document_id" value={document.id} />

          <div className="grid gap-3 sm:grid-cols-[12rem_1fr] sm:items-start">
            <div className="space-y-1">
              <Label htmlFor={`review-${document.id}`}>
                Hasil pemeriksaan
              </Label>
              <select
                id={`review-${document.id}`}
                name="review_status"
                defaultValue={document.review_status}
                className={ADMIN_SELECT_CLASS}
              >
                {OPSI_REVIEW.map((op) => (
                  <option key={op.value} value={op.value}>
                    {op.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <Label htmlFor={`note-${document.id}`}>Catatan admin</Label>
              <Textarea
                id={`note-${document.id}`}
                name="admin_note"
                rows={2}
                defaultValue={document.admin_note ?? ""}
                placeholder="Catatan untuk pemohon (opsional)."
                aria-invalid={catatanError ? true : undefined}
              />
              {catatanError ? (
                <p className="text-destructive text-xs">{catatanError}</p>
              ) : null}
            </div>
          </div>

          <Button type="submit" size="sm" disabled={pending}>
            {pending ? "Menyimpan..." : "Simpan hasil"}
          </Button>
        </form>
      </div>
    </article>
  );
}
