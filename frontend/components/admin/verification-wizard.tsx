"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Panel } from "@/components/admin/admin-ui";
import { DocumentReviewCard } from "@/components/admin/document-review-card";
import { VerificationPanel } from "@/components/admin/verification-panel";
import { StepNav } from "@/components/step-nav";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { DocumentRequirement, SubmissionDocument } from "@/lib/types";

interface VerificationWizardProps {
  submissionId: number;
  dataBuku: ReactNode;
  profilPemohon: ReactNode;
  requirements: DocumentRequirement[];
  documents: SubmissionDocument[];
}

interface Langkah {
  id: string;
  nama: string;
  keterangan: string;
  selesai: boolean;
  isi: ReactNode;
  /** Ringkasan satu baris untuk langkah keputusan. */
  hasil: string;
}

/**
 * Verifikasi satu bagian per satu bagian: data buku, profil pemohon, lalu
 * tiap persyaratan dokumen. Keputusan baru terbuka setelah semuanya
 * diperiksa. Backend menolak keputusan selama masih ada dokumen pending.
 */
export function VerificationWizard({
  submissionId,
  dataBuku,
  profilPemohon,
  requirements,
  documents,
}: VerificationWizardProps) {
  const [dibaca, setDibaca] = useState<string[]>([]);
  const [dipilih, setDipilih] = useState(0);
  const judulRef = useRef<HTMLHeadingElement>(null);
  const pindahRef = useRef(false);

  const sah = (doc: SubmissionDocument) => doc.review_status !== "rejected";
  const kurang = requirements.filter(
    (item) =>
      item.is_required &&
      !documents.some((doc) => doc.document_requirement_id === item.id && sah(doc)),
  );

  // Satu langkah per persyaratan; persyaratan opsional yang kosong dilewati,
  // dan dokumen dari persyaratan yang sudah nonaktif tetap ikut diperiksa.
  const kelompok = [
    ...requirements.map((item) => ({
      id: `dokumen-${item.id}`,
      nama: item.name,
      keterangan: item.description ?? "",
      wajib: item.is_required,
      berkas: documents.filter((doc) => doc.document_requirement_id === item.id),
    })),
    {
      id: "dokumen-lain",
      nama: "Dokumen lain",
      keterangan: "Dokumen dari persyaratan yang sudah tidak aktif.",
      wajib: false,
      berkas: documents.filter(
        (doc) =>
          !requirements.some((item) => item.id === doc.document_requirement_id),
      ),
    },
  ].filter((item) => item.wajib || item.berkas.length > 0);

  const daftar: Langkah[] = [
    {
      id: "data",
      nama: "Data buku",
      keterangan: "Cocokkan data buku yang diisi pemohon.",
      selesai: dibaca.includes("data"),
      isi: dataBuku,
      hasil: "Sudah diperiksa",
    },
    {
      id: "profil",
      nama: "Profil pemohon",
      keterangan: "Pastikan identitas pemohon lengkap dan masuk akal.",
      selesai: dibaca.includes("profil"),
      isi: profilPemohon,
      hasil: "Sudah diperiksa",
    },
    ...kelompok.map((item): Langkah => {
      const ditolak = item.berkas.filter((doc) => !sah(doc)).length;

      return {
        id: item.id,
        nama: item.nama,
        keterangan: item.keterangan,
        selesai: item.berkas.every((doc) => doc.review_status !== "pending"),
        isi:
          item.berkas.length === 0 ? (
            <p className="text-sm text-destructive">
              Dokumen wajib ini belum diunggah. Pengajuan perlu dikembalikan
              untuk revisi.
            </p>
          ) : (
            <div className="space-y-4">
              {item.berkas.map((doc) => (
                <DocumentReviewCard
                  key={doc.id}
                  document={doc}
                  submissionId={submissionId}
                  bisaDiperiksa
                />
              ))}
            </div>
          ),
        hasil:
          item.berkas.length === 0
            ? "Belum diunggah"
            : [
                `${item.berkas.length - ditolak} sesuai`,
                ditolak > 0 ? `${ditolak} ditolak` : null,
              ]
                .filter(Boolean)
                .join(", "),
      };
    }),
  ];

  const belum = daftar.findIndex((item) => !item.selesai);
  const batas = belum === -1 ? daftar.length : belum;
  const aktif = Math.min(dipilih, batas);
  const sekarang = daftar[aktif];
  const perluDibaca = sekarang?.id === "data" || sekarang?.id === "profil";

  // Pindahkan fokus ke judul langkah baru (bukan saat halaman pertama dimuat).
  useEffect(() => {
    if (pindahRef.current) {
      pindahRef.current = false;
      judulRef.current?.focus();
    }
  }, [aktif]);

  function pindah(tujuan: number) {
    pindahRef.current = true;
    setDipilih(tujuan);
  }

  function lanjut() {
    if (sekarang && perluDibaca && !sekarang.selesai) {
      setDibaca([...dibaca, sekarang.id]);
    }

    pindah(aktif + 1);
  }

  // Hanya penolakan yang belum ada penggantinya yang perlu direvisi.
  const catatanAwal = documents
    .filter(
      (doc) =>
        !sah(doc) &&
        !documents.some(
          (lain) =>
            lain.document_requirement_id === doc.document_requirement_id &&
            sah(lain),
        ),
    )
    .map(
      (doc) =>
        `- ${doc.requirement_name ?? doc.original_filename}: ${doc.admin_note ?? "perlu diganti"}`,
    )
    .concat(
      kurang
        .filter(
          (item) =>
            !documents.some((doc) => doc.document_requirement_id === item.id),
        )
        .map((item) => `- ${item.name}: belum diunggah`),
    )
    .join("\n");

  return (
    <div className="space-y-4">
      <Panel
        title="Pemeriksaan"
        description="Periksa satu per satu. Keputusan terbuka setelah semua bagian selesai diperiksa."
      >
        <div className="space-y-5">
          <StepNav
            label="Langkah pemeriksaan"
            langkah={[
              ...daftar,
              { id: "keputusan", nama: "Keputusan", selesai: false },
            ]}
            aktif={aktif}
            batas={batas}
            onPindah={pindah}
          />

          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">
              Langkah {aktif + 1} dari {daftar.length + 1}
            </p>
            <h3
              ref={judulRef}
              tabIndex={-1}
              className="text-lg font-semibold outline-none"
            >
              {sekarang?.nama ?? "Keputusan"}
            </h3>
            <p className="text-sm text-muted-foreground">
              {sekarang
                ? sekarang.keterangan
                : "Semua bagian sudah diperiksa. Cek ringkasannya, lalu pilih keputusan di bawah."}
            </p>
          </div>

          {sekarang ? (
            sekarang.isi
          ) : (
            <ul className="divide-y divide-border rounded-lg border">
              {daftar.map((item, index) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <p className="min-w-0 text-sm font-medium">{item.nama}</p>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge variant="outline">{item.hasil}</Badge>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      aria-label={`Periksa lagi ${item.nama}`}
                      onClick={() => pindah(index)}
                    >
                      Lihat
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <Button
              type="button"
              variant="outline"
              disabled={aktif === 0}
              onClick={() => pindah(aktif - 1)}
            >
              <ArrowLeft />
              Kembali
            </Button>
            {sekarang ? (
              <div className="flex flex-wrap items-center gap-3">
                {!sekarang.selesai && !perluDibaca ? (
                  <p id="alasan-terkunci" className="text-xs text-muted-foreground">
                    Tentukan hasil semua berkas di langkah ini dulu.
                  </p>
                ) : null}
                <Button
                  type="button"
                  disabled={!sekarang.selesai && !perluDibaca}
                  aria-describedby={
                    !sekarang.selesai && !perluDibaca
                      ? "alasan-terkunci"
                      : undefined
                  }
                  onClick={lanjut}
                >
                  {perluDibaca && !sekarang.selesai
                    ? "Sudah diperiksa, lanjut"
                    : "Lanjut"}
                  <ArrowRight />
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      </Panel>

      {sekarang ? null : (
        <VerificationPanel
          submissionId={submissionId}
          status="under_review"
          catatanAwal={catatanAwal}
          alasanBelumSetuju={
            kurang.length > 0
              ? `Belum bisa disetujui. Dokumen wajib belum ada atau ditolak: ${kurang.map((item) => item.name).join(", ")}.`
              : null
          }
        />
      )}
    </div>
  );
}
