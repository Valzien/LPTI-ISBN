"use client";

import { ArrowLeft } from "lucide-react";
import { useActionState, useState, type ReactNode } from "react";

import { Panel } from "@/components/admin/admin-ui";
import { ConfirmForm } from "@/components/admin/confirm-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  approveAction,
  recordIsbnAction,
  rejectAction,
  requestRevisionAction,
  startReviewAction,
  submitToPerpusnasAction,
  type AdminFormState,
} from "@/lib/actions";
import type { SubmissionStatus } from "@/lib/types";

const kosong: AdminFormState = { ok: false, message: "" };

/** Pesan error per field dari state form (bila ada). */
function pesanField(state: AdminFormState, field: string): string | null {
  const values = state.fieldErrors?.[field];

  return Array.isArray(values) && values.length > 0
    ? (values[0] as string)
    : null;
}

/** Tampilkan pesan kegagalan aksi (backend / validasi client). */
function PesanGagal({ state }: { state: AdminFormState }) {
  if (state.ok || !state.message) {
    return null;
  }

  return (
    <Alert variant="destructive" className="mb-4">
      <AlertDescription>{state.message}</AlertDescription>
    </Alert>
  );
}

/** Kotak info untuk status yang tidak memiliki aksi admin. */
function InfoStatus({ judul, teks }: { judul: string; teks: string }) {
  return (
    <div className="border-l-2 border-press-blue bg-sheet px-4 py-3 text-sm leading-relaxed text-muted-foreground">
      <strong className="font-semibold text-foreground">{judul}</strong> —{" "}
      {teks}
    </div>
  );
}

/** Kutipan catatan admin di dialog konfirmasi. */
function Kutipan({ teks }: { teks: string }) {
  return (
    <p className="max-h-40 overflow-y-auto rounded-md border border-border bg-muted px-3 py-2 break-words whitespace-pre-line text-foreground">
      {teks}
    </p>
  );
}

/** Keputusan yang formulirnya sedang dibuka; null = masih memilih. */
type Pilihan = "revisi" | "tolak" | "isbn" | null;

interface VerificationPanelProps {
  submissionId: number;
  status: SubmissionStatus;
  /** Alasan persetujuan belum bisa dilakukan; null bila boleh. */
  alasanBelumSetuju?: string | null;
  /** Isi awal catatan revisi, dirangkum dari dokumen yang ditolak. */
  catatanAwal?: string;
}

/**
 * Panel aksi verifikasi admin pada detail pengajuan (Tahap 6).
 *
 * Keputusan dipilih lewat tombol, lalu hanya formulir pilihan itu yang
 * tampil. Semua keputusan dikonfirmasi dulu sebelum dikirim.
 *
 * Aksi ditampilkan sesuai status; seluruh transisi divalidasi ulang oleh
 * backend (peta transisi tunggal + role check). Hook dipanggil tanpa syarat
 * (rules-of-hooks) lalu form dipilih dari status.
 */
export function VerificationPanel({
  submissionId,
  status,
  alasanBelumSetuju = null,
  catatanAwal = "",
}: VerificationPanelProps) {
  const [stMulai, actMulai, pendMulai] = useActionState(
    startReviewAction,
    kosong,
  );
  const [stRevisi, actRevisi, pendRevisi] = useActionState(
    requestRevisionAction,
    kosong,
  );
  const [stSetuju, actSetuju, pendSetuju] = useActionState(
    approveAction,
    kosong,
  );
  const [stTolak, actTolak, pendTolak] = useActionState(rejectAction, kosong);
  const [stPerpusnas, actPerpusnas, pendPerpusnas] = useActionState(
    submitToPerpusnasAction,
    kosong,
  );
  const [stIsbn, actIsbn, pendIsbn] = useActionState(recordIsbnAction, kosong);

  const [pilihan, setPilihan] = useState<Pilihan>(null);
  // Disimpan di sini supaya tidak hilang saat admin kembali ke pilihan.
  const [catatan, setCatatan] = useState(catatanAwal);
  const [alasan, setAlasan] = useState("");
  const [isbn, setIsbn] = useState("");

  const tombolKembali = (
    <Button type="button" variant="outline" onClick={() => setPilihan(null)}>
      <ArrowLeft />
      Ganti keputusan
    </Button>
  );

  if (status === "submitted" || status === "resubmitted") {
    return (
      <Panel
        title="Mulai verifikasi"
        description="Periksa data buku dan dokumen pengajuan ini, lalu tentukan langkah: minta revisi, setujui, atau tolak."
      >
        <PesanGagal state={stMulai} />
        <form action={actMulai}>
          <input type="hidden" name="id" value={submissionId} />
          <Button type="submit" disabled={pendMulai}>
            {pendMulai ? "Mengirim..." : "Mulai verifikasi"}
          </Button>
        </form>
      </Panel>
    );
  }

  const panelRevisi = (
    <Panel
      title="Minta revisi"
      description="Kembalikan pengajuan ke pemohon. Catatan wajib diisi — inilah satu-satunya panduan pemohon memperbaiki pengajuan."
    >
      <PesanGagal state={stRevisi} />
      <ConfirmForm
        action={actRevisi}
        judul="Kirim permintaan revisi?"
        keterangan={
          <>
            <p>
              Pengajuan dikembalikan ke pemohon untuk diperbaiki, dengan catatan
              ini:
            </p>
            <Kutipan teks={catatan} />
          </>
        }
        tombolYakin="Ya, minta revisi"
        className="space-y-3"
      >
        <input type="hidden" name="id" value={submissionId} />
        <div className="space-y-1.5">
          <Label htmlFor="note">Catatan revisi</Label>
          <Textarea
            id="note"
            name="note"
            rows={3}
            required
            minLength={5}
            maxLength={2000}
            autoFocus
            value={catatan}
            onChange={(event) => setCatatan(event.target.value)}
            placeholder="Contoh: Sinopsis perlu dilengkapi dan halaman sampul wajib diganti."
            aria-invalid={pesanField(stRevisi, "note") ? true : undefined}
          />
          {pesanField(stRevisi, "note") ? (
            <p className="text-destructive text-xs">
              {pesanField(stRevisi, "note")}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          {tombolKembali}
          <Button type="submit" disabled={pendRevisi}>
            {pendRevisi ? "Mengirim..." : "Kirim permintaan revisi"}
          </Button>
        </div>
      </ConfirmForm>
    </Panel>
  );

  const panelTolak = (
    <Panel
      title="Tolak pengajuan"
      description="Menolak mengakhiri pengajuan. Alasan wajib diisi — tersimpan di histori status dan dilihat pemohon."
    >
      <PesanGagal state={stTolak} />
      <ConfirmForm
        action={actTolak}
        judul="Tolak pengajuan ini?"
        keterangan={
          <>
            <p>
              Pengajuan berakhir dan tidak bisa dibuka lagi. Pemohon akan
              melihat alasan ini:
            </p>
            <Kutipan teks={alasan} />
          </>
        }
        tombolYakin="Ya, tolak"
        bahaya
        className="space-y-3"
      >
        <input type="hidden" name="id" value={submissionId} />
        <div className="space-y-1.5">
          <Label htmlFor="reason">Alasan penolakan</Label>
          <Textarea
            id="reason"
            name="reason"
            rows={3}
            required
            minLength={5}
            maxLength={2000}
            autoFocus
            value={alasan}
            onChange={(event) => setAlasan(event.target.value)}
            placeholder="Contoh: Naskah tidak memenuhi kriteria keaslian yang dipersyaratkan."
            aria-invalid={pesanField(stTolak, "reason") ? true : undefined}
          />
          {pesanField(stTolak, "reason") ? (
            <p className="text-destructive text-xs">
              {pesanField(stTolak, "reason")}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          {tombolKembali}
          <Button type="submit" variant="destructive" disabled={pendTolak}>
            {pendTolak ? "Mengirim..." : "Tolak pengajuan"}
          </Button>
        </div>
      </ConfirmForm>
    </Panel>
  );

  /** Tombol pilihan keputusan; tombol utamanya berbeda per status. */
  const panelPilihan = (
    utama: ReactNode,
    keterangan: string,
    tambahan: ReactNode = null,
  ) => (
    <Panel title="Pilih keputusan" description={keterangan}>
      <div className="flex flex-wrap items-start gap-2">
        {utama}
        <Button
          type="button"
          variant="outline"
          disabled={pendSetuju}
          onClick={() => setPilihan("revisi")}
        >
          Minta revisi
        </Button>
        <Button
          type="button"
          variant="destructive"
          disabled={pendSetuju}
          onClick={() => setPilihan("tolak")}
        >
          Tolak
        </Button>
      </div>
      {tambahan}
    </Panel>
  );

  if (status === "under_review" || status === "submitted_to_perpusnas") {
    if (pilihan === "revisi") {
      return panelRevisi;
    }

    if (pilihan === "tolak") {
      return panelTolak;
    }
  }

  if (status === "under_review") {
    return (
      <div>
        <PesanGagal state={stSetuju} />
        {panelPilihan(
          <ConfirmForm
            action={actSetuju}
            judul="Setujui pengajuan ini?"
            keterangan={
              <p>
                Data dan dokumen dinyatakan sesuai, lalu pengajuan siap diajukan
                ke Perpusnas. Ini belum berarti nomor ISBN sudah terbit.
              </p>
            }
            tombolYakin="Ya, setujui"
          >
            <input type="hidden" name="id" value={submissionId} />
            <Button
              type="submit"
              disabled={pendSetuju || alasanBelumSetuju !== null}
              aria-describedby={alasanBelumSetuju ? "alasan-setuju" : undefined}
            >
              {pendSetuju ? "Mengirim..." : "Setujui"}
            </Button>
          </ConfirmForm>,
          "Minta revisi dan tolak akan meminta catatan untuk pemohon.",
          alasanBelumSetuju ? (
            <p id="alasan-setuju" className="mt-3 text-sm text-muted-foreground">
              {alasanBelumSetuju}
            </p>
          ) : null,
        )}
      </div>
    );
  }

  if (status === "approved_for_processing") {
    return (
      <Panel
        title="Ajukan ke Perpusnas"
        description="Kirim dulu pengajuannya di portal ISBN Perpusnas, lalu catat tanggalnya di sini supaya pemohon tahu prosesnya sudah sampai mana."
      >
        <PesanGagal state={stPerpusnas} />
        <ConfirmForm
          action={actPerpusnas}
          judul="Catat sudah diajukan ke Perpusnas?"
          keterangan={
            <p>
              Pastikan pengajuannya memang sudah dikirim di portal Perpusnas.
              Pemohon akan diberi tahu.
            </p>
          }
          tombolYakin="Ya, catat"
          className="space-y-3"
        >
          <input type="hidden" name="id" value={submissionId} />
          <div className="grid items-start gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="perpusnas_submitted_at">Tanggal diajukan</Label>
              <Input
                id="perpusnas_submitted_at"
                name="perpusnas_submitted_at"
                type="date"
                required
                aria-invalid={
                  pesanField(stPerpusnas, "perpusnas_submitted_at")
                    ? true
                    : undefined
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="perpusnas_reference">
                Nomor referensi (bila ada)
              </Label>
              <Input
                id="perpusnas_reference"
                name="perpusnas_reference"
                maxLength={255}
              />
            </div>
          </div>
          <Button type="submit" disabled={pendPerpusnas}>
            {pendPerpusnas ? "Menyimpan..." : "Catat sudah diajukan"}
          </Button>
        </ConfirmForm>
      </Panel>
    );
  }

  if (status === "submitted_to_perpusnas") {
    if (pilihan !== "isbn") {
      return panelPilihan(
        <Button type="button" onClick={() => setPilihan("isbn")}>
          Catat nomor ISBN
        </Button>,
        "Catat nomornya bila sudah ditetapkan. Pilih revisi atau tolak bila Perpusnas mengembalikan atau menolak permohonan.",
      );
    }

    return (
      <Panel
        title="Catat nomor ISBN"
        description={
          <>
            Catat di sini{" "}
            <strong className="font-semibold text-foreground">
              hanya nomor ISBN yang sudah sah ditetapkan
            </strong>{" "}
            oleh pihak berwenang — sistem tidak pernah menghasilkan nomor ISBN.
          </>
        }
      >
        <PesanGagal state={stIsbn} />
        <ConfirmForm
          action={actIsbn}
          judul="Catat nomor ISBN ini?"
          keterangan={
            <>
              <p>
                Cocokkan lagi dengan surat penetapannya. Setelah dicatat, nomor
                tidak bisa diubah dari halaman ini.
              </p>
              <Kutipan teks={isbn} />
            </>
          }
          tombolYakin="Ya, catat ISBN"
          className="space-y-3"
        >
          <input type="hidden" name="id" value={submissionId} />
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="isbn_number">Nomor ISBN</Label>
              <Input
                id="isbn_number"
                name="isbn_number"
                required
                autoFocus
                value={isbn}
                onChange={(event) => setIsbn(event.target.value)}
                placeholder="978-602-1234-56-7"
                className="font-mono"
                aria-invalid={
                  pesanField(stIsbn, "isbn_number") ? true : undefined
                }
              />
              {pesanField(stIsbn, "isbn_number") ? (
                <p className="text-destructive text-xs">
                  {pesanField(stIsbn, "isbn_number")}
                </p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="isbn_assigned_at">Tanggal penetapan</Label>
              <Input
                id="isbn_assigned_at"
                name="isbn_assigned_at"
                type="date"
                required
                aria-invalid={
                  pesanField(stIsbn, "isbn_assigned_at") ? true : undefined
                }
              />
              {pesanField(stIsbn, "isbn_assigned_at") ? (
                <p className="text-destructive text-xs">
                  {pesanField(stIsbn, "isbn_assigned_at")}
                </p>
              ) : null}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="isbn_source_note">
              Sumber / keterangan penerbitan
            </Label>
            <Textarea
              id="isbn_source_note"
              name="isbn_source_note"
              required
              rows={2}
              placeholder="Contoh: Surat penetapan penerbit bernomor 001/2026."
              aria-invalid={
                pesanField(stIsbn, "isbn_source_note") ? true : undefined
              }
            />
            {pesanField(stIsbn, "isbn_source_note") ? (
              <p className="text-destructive text-xs">
                {pesanField(stIsbn, "isbn_source_note")}
              </p>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
            {tombolKembali}
            <Button type="submit" disabled={pendIsbn}>
              {pendIsbn ? "Menyimpan..." : "Catat nomor ISBN"}
            </Button>
          </div>
        </ConfirmForm>
      </Panel>
    );
  }

  if (status === "draft") {
    return (
      <InfoStatus
        judul="Masih draft"
        teks="menunggu pemohon melengkapi data dan dokumen lalu mengajukan ke verifikasi."
      />
    );
  }

  if (status === "needs_revision") {
    return (
      <InfoStatus
        judul="Menunggu revisi pemohon"
        teks="catatan revisi sudah dikirim; verifikasi dilanjutkan setelah pemohon mengajukan ulang."
      />
    );
  }

  if (status === "isbn_assigned") {
    return (
      <InfoStatus
        judul="Alur selesai"
        teks="nomor ISBN sudah tercatat pada pengajuan ini."
      />
    );
  }

  return (
    <InfoStatus
      judul="Pengajuan ditolak"
      teks="alasan penolakan tersimpan di histori status; tidak ada aksi verifikasi lanjutan."
    />
  );
}
