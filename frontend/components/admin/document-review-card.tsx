"use client";

import { Check, Download, X } from "lucide-react";
import { useActionState } from "react";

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

const kosong: AdminFormState = { ok: false, message: "" };

interface DocumentReviewCardProps {
  document: SubmissionDocument;
  submissionId: number;
  /** Form hasil pemeriksaan hanya tampil saat status Dalam Verifikasi. */
  bisaDiperiksa: boolean;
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
  bisaDiperiksa,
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
        <div className="flex flex-wrap items-center gap-2">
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

      {!bisaDiperiksa && document.admin_note ? (
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Catatan: {document.admin_note}
        </p>
      ) : null}

      {bisaDiperiksa ? (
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

            <div className="space-y-1">
              <Label htmlFor={`note-${document.id}`}>Catatan admin</Label>
              <Textarea
                id={`note-${document.id}`}
                name="admin_note"
                rows={2}
                defaultValue={document.admin_note ?? ""}
                placeholder="Kalau ditolak, tulis apa yang perlu diperbaiki pemohon."
                aria-invalid={catatanError ? true : undefined}
              />
              {catatanError ? (
                <p className="text-destructive text-xs">{catatanError}</p>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="submit"
                name="review_status"
                value="approved"
                size="sm"
                disabled={pending}
              >
                <Check />
                Dokumen sesuai
              </Button>
              <Button
                type="submit"
                name="review_status"
                value="rejected"
                size="sm"
                variant="outline"
                className="text-destructive"
                disabled={pending}
              >
                <X />
                Tolak dokumen
              </Button>
            </div>
          </form>
        </div>
      ) : null}
    </article>
  );
}
