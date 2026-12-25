"use client";

import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { DocumentList } from "@/components/submission/document-list";
import { DocumentUploader } from "@/components/submission/document-uploader";
import { StatusActions } from "@/components/submission/status-actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type {
  DocumentRequirement,
  SubmissionDocument,
  SubmissionStatus,
} from "@/lib/types";
import { cn } from "@/lib/utils";

interface DocumentWizardProps {
  submissionId: number;
  status: SubmissionStatus;
  requirements: DocumentRequirement[];
  documents: SubmissionDocument[];
}

/**
 * Unggah dokumen satu per satu: tiap persyaratan menjadi satu langkah dan
 * langkah berikutnya baru terbuka setelah dokumen wajib terisi. Langkah
 * terakhir merangkum isi lalu mengajukan. Backend tetap memeriksa ulang.
 */
export function DocumentWizard({
  submissionId,
  status,
  requirements,
  documents,
}: DocumentWizardProps) {
  const berkasUntuk = (requirement: DocumentRequirement) =>
    documents.filter((doc) => doc.document_requirement_id === requirement.id);

  // Berkas yang ditolak verifikator tidak dihitung — harus ada penggantinya.
  const terpenuhi = (requirement: DocumentRequirement) =>
    berkasUntuk(requirement).some((doc) => doc.review_status !== "rejected");

  const belumLengkap = requirements.findIndex(
    (requirement) => requirement.is_required && !terpenuhi(requirement),
  );
  const langkahPeriksa = requirements.length;
  const batas = belumLengkap === -1 ? langkahPeriksa : belumLengkap;

  const [dipilih, setDipilih] = useState(batas);
  const [belumDiunggah, setBelumDiunggah] = useState(false);
  const judulRef = useRef<HTMLHeadingElement>(null);
  const pindahRef = useRef(false);

  const langkah = Math.min(dipilih, batas);
  const requirement = requirements[langkah];

  // Pindahkan fokus ke judul langkah baru (bukan saat halaman pertama dimuat).
  useEffect(() => {
    if (pindahRef.current) {
      pindahRef.current = false;
      judulRef.current?.focus();
    }
  }, [langkah]);

  function pindah(tujuan: number) {
    pindahRef.current = true;
    setBelumDiunggah(false);
    setDipilih(tujuan);
  }

  const berkas = requirement ? berkasUntuk(requirement) : [];
  const sudahAda = requirement ? terpenuhi(requirement) : true;
  const terkunci = requirement?.is_required === true && !sudahAda;
  const berkasLain = documents.filter(
    (doc) =>
      !requirements.some((item) => item.id === doc.document_requirement_id),
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Dokumen Persyaratan</CardTitle>
        <CardDescription>
          Lengkapi satu per satu. Berkas disimpan privat dan hanya dapat dilihat
          oleh Anda serta verifikator.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <ol className="flex flex-wrap gap-2" aria-label="Langkah dokumen">
          {[...requirements, null].map((item, index) => {
            const aktif = index === langkah;
            const selesai = item !== null && terpenuhi(item);
            const nama = item?.name ?? "Periksa & ajukan";

            return (
              <li key={item?.id ?? "periksa"}>
                <button
                  type="button"
                  onClick={() => pindah(index)}
                  disabled={aktif || index > batas}
                  aria-current={aktif ? "step" : undefined}
                  aria-label={`Langkah ${index + 1}: ${nama}${selesai ? " (sudah terisi)" : ""}`}
                  title={nama}
                  className={cn(
                    "flex size-9 items-center justify-center rounded-full border text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    aktif
                      ? "border-primary bg-primary text-primary-foreground"
                      : selesai
                        ? "border-primary text-primary hover:bg-accent"
                        : "border-border text-muted-foreground enabled:hover:bg-muted",
                    index > batas && "opacity-50",
                  )}
                >
                  {selesai && !aktif ? <Check className="size-4" /> : index + 1}
                </button>
              </li>
            );
          })}
        </ol>

        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">
            Langkah {langkah + 1} dari {requirements.length + 1}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <h2
              ref={judulRef}
              tabIndex={-1}
              className="text-lg font-semibold outline-none"
            >
              {requirement?.name ?? "Periksa & ajukan"}
            </h2>
            {requirement ? (
              <Badge variant={requirement.is_required ? "outline" : "secondary"}>
                {requirement.is_required ? "Wajib" : "Opsional"}
              </Badge>
            ) : null}
          </div>
          <p className="text-sm text-muted-foreground">
            {requirement
              ? requirement.description
              : "Pastikan semua dokumen sudah benar sebelum diajukan."}
          </p>
        </div>

        {requirement ? (
          <>
            {berkas.length > 0 && !sudahAda ? (
              <Alert variant="destructive">
                <AlertDescription>
                  Dokumen ini ditolak verifikator. Unggah berkas pengganti
                  {requirement.is_required ? " untuk melanjutkan." : " bila perlu."}
                </AlertDescription>
              </Alert>
            ) : null}

            {berkas.length > 0 ? (
              <DocumentList documents={berkas} editable />
            ) : null}

            <DocumentUploader
              key={requirement.id}
              submissionId={submissionId}
              requirement={requirement}
              terpenuhi={sudahAda}
              onPilihBerkas={setBelumDiunggah}
            />
          </>
        ) : (
          <>
            <ul className="divide-y divide-border rounded-lg border">
              {requirements.map((item, index) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {berkasUntuk(item)
                        .filter((doc) => doc.review_status !== "rejected")
                        .map((doc) => doc.original_filename)
                        .join(", ") || "Belum diunggah (opsional)"}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-label={`Ubah ${item.name}`}
                    onClick={() => pindah(index)}
                  >
                    Ubah
                  </Button>
                </li>
              ))}
            </ul>

            {berkasLain.length > 0 ? (
              <div className="space-y-2">
                <p className="text-sm font-medium">Dokumen lain</p>
                <DocumentList documents={berkasLain} editable />
              </div>
            ) : null}

            <StatusActions submissionId={submissionId} status={status} />
          </>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <Button
            type="button"
            variant="outline"
            disabled={langkah === 0}
            onClick={() => pindah(langkah - 1)}
          >
            <ArrowLeft />
            Kembali
          </Button>
          {requirement ? (
            <div className="flex flex-wrap items-center gap-3">
              {belumDiunggah || terkunci ? (
                <p id="alasan-terkunci" className="text-xs text-muted-foreground">
                  {belumDiunggah
                    ? "Berkas sudah dipilih, tapi belum diunggah."
                    : "Unggah dokumen ini dulu untuk lanjut."}
                </p>
              ) : null}
              <Button
                type="button"
                disabled={terkunci || belumDiunggah}
                aria-describedby={
                  terkunci || belumDiunggah ? "alasan-terkunci" : undefined
                }
                onClick={() => pindah(langkah + 1)}
              >
                {sudahAda ? "Lanjut" : "Lewati"}
                <ArrowRight />
              </Button>
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
