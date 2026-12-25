"use client";

import { useActionState } from "react";

import {
  uploadDocumentAction,
  type SubmissionFormState,
} from "@/lib/actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatUkuranFile } from "@/lib/format";
import type { DocumentRequirement } from "@/lib/types";
import { cn } from "@/lib/utils";

const initialState: SubmissionFormState = { ok: false, message: "" };

/** Label singkat untuk MIME type yang umum dipakai persyaratan dokumen. */
const MIME_LABEL: Record<string, string> = {
  "application/pdf": "PDF",
  "image/jpeg": "JPG",
  "image/png": "PNG",
};

function labelMime(mime: string): string {
  return MIME_LABEL[mime] ?? mime;
}

interface DocumentUploaderProps {
  submissionId: number;
  requirement: DocumentRequirement;
  /** Sudah ada berkas sah untuk persyaratan ini. */
  terpenuhi: boolean;
  /** Dipanggil saat ada/tidaknya berkas terpilih yang belum diunggah berubah. */
  onPilihBerkas: (ada: boolean) => void;
}

/**
 * Formulir unggah satu dokumen persyaratan — multipart ke
 * POST /api/v1/submissions/{id}/documents; batas ukuran & tipe berkas
 * mengikuti konfigurasi persyaratan dari backend.
 */
export function DocumentUploader({
  submissionId,
  requirement,
  terpenuhi,
  onPilihBerkas,
}: DocumentUploaderProps) {
  const [state, formAction, pending] = useActionState(
    uploadDocumentAction,
    initialState,
  );

  const accept = requirement.allowed_mime_types.join(",");
  const tipeLabel = requirement.allowed_mime_types.map(labelMime).join(", ");

  return (
    <form
      action={formAction}
      onReset={() => onPilihBerkas(false)}
      aria-describedby={`aturan-${requirement.id}`}
    >
      <input type="hidden" name="submission_id" value={submissionId} />
      <input
        type="hidden"
        name="document_requirement_id"
        value={requirement.id}
      />

      <p
        id={`aturan-${requirement.id}`}
        className="text-muted-foreground text-xs"
      >
        Tipe yang diizinkan: {tipeLabel} — maksimal{" "}
        {formatUkuranFile(requirement.max_file_size)}.
      </p>

      <div className="mt-3 space-y-2">
        <Label htmlFor={`file-${requirement.id}`} className="sr-only">
          Berkas {requirement.name}
        </Label>
        <Input
          id={`file-${requirement.id}`}
          name="file"
          type="file"
          accept={accept}
          required
          onChange={(event) =>
            onPilihBerkas((event.target.files?.length ?? 0) > 0)
          }
          className="max-w-md"
          aria-invalid={state.fieldErrors?.file ? true : undefined}
        />
        {state.fieldErrors?.file?.map((err) => (
          <p key={err} className="text-xs text-destructive">
            {err}
          </p>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-3">
        <Button type="submit" size="sm" disabled={pending}>
          {pending
            ? "Mengunggah..."
            : terpenuhi
              ? "Tambah berkas"
              : "Unggah berkas"}
        </Button>
        {state.ok && state.message ? (
          <p
            role="status"
            className={cn("text-sm font-medium text-emerald-600 dark:text-emerald-400")}
          >
            {state.message}
          </p>
        ) : null}
      </div>

      {/* Pesan umum (mis. 422 tipe/ukuran) — pesan field sudah tampil di atas. */}
      {!state.ok && state.message && !state.fieldErrors?.file ? (
        <Alert variant="destructive" className="mt-3">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}
    </form>
  );
}
