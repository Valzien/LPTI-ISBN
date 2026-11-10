import {
  ArrowRight,
  ClipboardList,
  FileUp,
  PenLine,
  ShieldCheck,
  Stamp,
  UserPlus,
} from "lucide-react";
import Link from "next/link";

import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { SubmissionStatus } from "@/lib/types";
import { STATUS_ORDER } from "@/lib/status";

const LANGKAH = [
  {
    nomor: "01",
    judul: "Daftar akun pemohon",
    isi: "Buat akun dengan data diri yang valid, lalu tunggu verifikasi admin.",
    icon: UserPlus,
  },
  {
    nomor: "02",
    judul: "Siapkan pengajuan",
    isi: "Isi data buku dan unggah dokumen sesuai persyaratan yang berlaku.",
    icon: FileUp,
  },
  {
    nomor: "03",
    judul: "Verifikasi oleh admin",
    isi: "Admin meninjau kelengkapan. Bila perlu perbaikan, Anda menerima catatan revisi.",
    icon: ClipboardList,
  },
  {
    nomor: "04",
    judul: "Pencatatan ISBN",
    isi: "Setelah disetujui, nomor ISBN yang telah sah ditetapkan dicatat oleh admin.",
    icon: Stamp,
  },
];

/**
 * DATA CONTOH (preview Tahap 3) — daftar riil dikelola admin lewat API
 * dan dapat berubah sewaktu-waktu (master prompt §Persyaratan Dokumen).
 */
const PERSYARATAN_CONTOH = [
  {
    nama: "KTP Penulis / Surat Keterangan Penerbit",
    ket: "Identitas pemohon dalam satu berkas PDF atau foto.",
  },
  {
    nama: "Surat Pernyataan Keaslian Naskah",
    ket: "Ditandatangani penulis atau penerbit yang bertanggung jawab.",
  },
  {
    nama: "Sinopsis Buku",
    ket: "Ringkasan isi buku, kurang lebih satu halaman.",
  },
  {
    nama: "Contoh Isi / Sampul Buku",
    ket: "Beberapa halaman awal naskah dan desain sampul.",
  },
];

const PENJELASAN_STATUS: Record<SubmissionStatus, string> = {
  draft: "Pengajuan sedang disiapkan dan belum dikirim.",
  submitted: "Sudah dikirim, menunggu pemeriksaan verifikator.",
  under_review: "Sedang diperiksa oleh tim verifikasi.",
  needs_revision: "Perlu perbaikan — catatan revisi dikirim ke pemohon.",
  resubmitted: "Revisi telah dikirim ulang dan menunggu pemeriksaan.",
  approved_for_processing:
    "Disetujui untuk diproses lebih lanjut (belum berarti ISBN diterbitkan).",
  isbn_assigned: "Nomor ISBN yang sah telah dicatat oleh admin.",
  rejected: "Pengajuan ditolak beserta alasannya.",
};

function JudulSeksi({
  eyebrow,
  judul,
  deskripsi,
}: {
  eyebrow: string;
  judul: string;
  deskripsi: string;
}) {
  return (
    <div className="mb-8 max-w-3xl">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-border pb-3">
        <h2 className="font-heading text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
          {judul}
        </h2>
        <span className="font-mono text-[0.6875rem] tracking-[0.12em] text-press-red uppercase">
          {eyebrow}
        </span>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
        {deskripsi}
      </p>
    </div>
  );
}

export const metadata = {
  title: "Pendaftaran ISBN",
  description:
    "Ajukan ISBN buku, unggah dokumen persyaratan, dan pantau verifikasi.",
};

export default function AjukanIsbnPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border bg-sheet">
        <div className="pointer-events-none absolute inset-0 press-grid opacity-60" />
        <div className="relative mx-auto w-full max-w-7xl px-4 py-14 sm:py-20">
          <div className="press-enter max-w-3xl space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="outline" className="gap-1.5">
                <ShieldCheck className="size-3.5" />
                Platform independen — bukan portal resmi Perpusnas
              </Badge>
              <span className="font-mono text-[0.6875rem] tracking-[0.12em] text-muted-foreground uppercase">
                Lembar 01 / Meja ISBN
              </span>
            </div>

            <h1 className="max-w-[18ch] font-heading text-4xl leading-[0.98] font-semibold tracking-[-0.04em] text-balance sm:text-5xl">
              Kelola pengajuan ISBN buku Anda secara tertib dan terlacak
            </h1>

            <p className="max-w-[62ch] text-sm leading-relaxed text-muted-foreground sm:text-base">
              LPTI-ISBN membantu penulis dan penerbit menyiapkan pengajuan
              ISBN, mengunggah dokumen persyaratan, dan memantau proses
              verifikasi — lengkap dengan riwayat setiap perubahan status.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Button size="cta" render={<Link href="/register" />}>
                Daftar Sekarang
                <ArrowRight />
              </Button>
              <Button
                variant="outline"
                size="cta"
                render={<Link href="/login" />}
              >
                Masuk
              </Button>
              <Button
                variant="ghost"
                size="cta"
                render={<Link href="#alur" />}
              >
                Lihat alur pengajuan
              </Button>
            </div>

            <p className="max-w-[58ch] text-xs leading-relaxed text-muted-foreground">
              Nomor ISBN tidak pernah dibuat otomatis oleh sistem — hanya
              dicatat oleh admin setelah ditetapkan secara sah.
            </p>
          </div>
        </div>
      </section>

      <section id="alur" className="scroll-mt-24 border-b border-border">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:py-16">
          <JudulSeksi
            eyebrow="Alur Pengajuan"
            judul="Empat langkah dari naskah hingga pencatatan ISBN"
            deskripsi="Setiap tahap tercatat otomatis dalam histori status, sehingga Anda selalu tahu posisi pengajuan."
          />
          <div className="grid border-t border-l border-border sm:grid-cols-2 lg:grid-cols-4">
            {LANGKAH.map((langkah) => {
              const Icon = langkah.icon;

              return (
                <div
                  key={langkah.nomor}
                  className="border-r border-b border-border p-5"
                >
                  <span className="flex size-9 items-center justify-center border border-border text-press-red">
                    <Icon className="size-4" />
                  </span>
                  <p className="mt-8 font-mono text-[0.6875rem] tracking-[0.12em] text-press-red uppercase">
                    Langkah {langkah.nomor}
                  </p>
                  <h3 className="mt-2 font-heading text-base leading-tight font-semibold">
                    {langkah.judul}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {langkah.isi}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section
        id="persyaratan"
        className="scroll-mt-24 border-b border-border bg-sheet"
      >
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:py-16">
          <JudulSeksi
            eyebrow="Persyaratan Dokumen"
            judul="Dokumen yang umumnya disiapkan"
            deskripsi="Daftar persyaratan bersifat dinamis dan sepenuhnya dikelola oleh admin platform."
          />

          <div className="mb-5 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">Data contoh (preview)</Badge>
            <p className="max-w-[62ch] text-sm leading-relaxed text-muted-foreground">
              Nama dan ketentuan di bawah ini adalah data sementara untuk
              pratinjau tampilan dan akan diganti dengan data dari admin.
            </p>
          </div>

          <div className="grid border-t border-l border-border sm:grid-cols-2">
            {PERSYARATAN_CONTOH.map((syarat) => (
              <div
                key={syarat.nama}
                className="border-r border-b border-border p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-heading text-base leading-tight font-semibold">
                    {syarat.nama}
                  </h3>
                  <Badge variant="outline" className="shrink-0">
                    Wajib
                  </Badge>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {syarat.ket}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="status" className="border-b border-border">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:py-16">
          <JudulSeksi
            eyebrow="Pelacakan Status"
            judul="Delapan status resmi untuk setiap pengajuan"
            deskripsi="Perubahan status hanya terjadi melalui transisi yang sah dan tercatat dalam histori beserta pelakunya."
          />
          <div className="grid border-t border-l border-border sm:grid-cols-2">
            {STATUS_ORDER.map((status) => (
              <div
                key={status}
                className="flex items-start gap-3 border-r border-b border-border p-4"
              >
                <StatusBadge status={status} className="mt-0.5 shrink-0" />
                <p className="text-sm leading-snug text-muted-foreground">
                  {PENJELASAN_STATUS[status]}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Label dan urutan ini selaras dengan definisi status di backend.
          </p>
        </div>
      </section>

      <section className="bg-ink text-paper">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-12 sm:py-14 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="max-w-[18ch] font-heading text-3xl leading-[1.02] font-semibold tracking-[-0.03em] sm:text-4xl">
              Siap mengajukan buku Anda?
            </h2>
            <p className="mt-3 max-w-[55ch] text-sm leading-relaxed text-paper/80">
              Buat akun pemohon, siapkan dokumen, dan lacak prosesnya hingga
              pencatatan ISBN.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              size="cta"
              className="bg-paper text-ink hover:bg-press-red hover:text-white"
              render={<Link href="/register" />}
            >
              Daftar
            </Button>
            <Button
              size="cta"
              variant="outline"
              className="border-paper/40 text-paper hover:border-paper hover:bg-paper hover:text-ink"
              render={<Link href="/login" />}
            >
              Masuk
            </Button>
          </div>
        </div>

        <div className="border-t border-paper/20">
          <div className="mx-auto flex w-full max-w-7xl items-start gap-2 px-4 py-4 text-xs text-paper/70">
            <PenLine className="mt-0.5 size-3.5 shrink-0" />
            <p>
              LPTI-ISBN bukan situs resmi pemerintah dan tidak menerbitkan
              nomor ISBN. Nomor hanya dicatat setelah ditetapkan oleh pihak
              yang berwenang sesuai ketentuan yang berlaku.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
