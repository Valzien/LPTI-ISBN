"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState } from "react";

import { DocumentReviewCard } from "@/components/admin/document-review-card";
import { StepNav } from "@/components/step-nav";
import { Button } from "@/components/ui/button";
import type { SubmissionDocument } from "@/lib/types";

/** Arsip dokumen setelah diperiksa: hanya baca, satu dokumen per tampilan. */
export function DocumentViewer({
  submissionId,
  documents,
}: {
  submissionId: number;
  documents: SubmissionDocument[];
}) {
  const [dipilih, setDipilih] = useState(0);
  const terakhir = documents.length - 1;
  const aktif = Math.min(dipilih, terakhir);

  return (
    <div className="space-y-5">
      <StepNav
        label="Pilih dokumen"
        langkah={documents.map((doc) => ({
          id: doc.id,
          nama: doc.requirement_name ?? doc.original_filename,
          selesai: false,
        }))}
        aktif={aktif}
        batas={terakhir}
        onPindah={setDipilih}
      />

      <p className="text-xs text-muted-foreground" aria-live="polite">
        Dokumen {aktif + 1} dari {documents.length}
      </p>

      <DocumentReviewCard
        key={documents[aktif].id}
        document={documents[aktif]}
        submissionId={submissionId}
        bisaDiperiksa={false}
      />

      <div className="flex justify-between gap-3 border-t border-border pt-4">
        <Button
          type="button"
          variant="outline"
          disabled={aktif === 0}
          onClick={() => setDipilih(aktif - 1)}
        >
          <ArrowLeft />
          Sebelumnya
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={aktif === terakhir}
          onClick={() => setDipilih(aktif + 1)}
        >
          Berikutnya
          <ArrowRight />
        </Button>
      </div>
    </div>
  );
}
