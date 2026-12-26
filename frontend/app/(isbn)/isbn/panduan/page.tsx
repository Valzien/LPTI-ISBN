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
import { getCurrentUser } from "@/lib/session";
import type { SubmissionStatus } from "@/lib/types";
import { STATUS_ORDER } from "@/lib/status";
import { WORK_TYPES } from "@/lib/work-type";

const LANGKAH = [
  {
    judul: "Daftar akun pemohon",
    isi: "Buat akun dengan data diri yang benar. Akun langsung bisa dipakai.",
    icon: UserPlus,
  },
  {
    judul: "Siapkan pengajuan",
    isi: "Isi data buku dan unggah dokumen sesuai persyaratan yang berlaku.",
    icon: FileUp,
  },
  {
    judul: "Verifikasi oleh admin",
    isi: "Admin meninjau kelengkapan. Bila perlu perbaikan, Anda menerima catatan revisi.",
    icon: ClipboardList,
  },
  {
    judul: "Pencatatan ISBN",
    isi: "Setelah disetujui, pengajuan diteruskan ke Perpusnas. Nomor ISBN yang sah lalu dicatat oleh admin.",
    icon: Stamp,
  },
];

/** Gambaran umum; daftar yang berlaku diatur admin di /admin/persyaratan. */
const DOKUMEN = [
  {
    nama: "KTP penulis atau surat keterangan penerbit",
    ket: "Identitas pemohon dalam satu berkas PDF atau foto.",
    wajib: true,
  },
  {
    nama: "Surat pernyataan keaslian naskah",
    ket: "Bermeterai dan ditandatangani penulis atau penerbit.",
    wajib: true,
  },
  {
    nama: "Halaman depan buku",
    ket: "Halaman judul, balik halaman judul, kata pengantar, dan daftar isi dalam satu PDF.",
    wajib: true,
  },
  {
    nama: "Sinopsis buku",
    ket: "Ringkasan isi buku, satu sampai dua halaman.",
    wajib: true,
  },
  {
    nama: "Dummy buku",
    ket: "Sampul dan isi buku yang siap terbit dalam satu PDF.",
    wajib: false,
  },
];

const TIDAK_DAPAT_ISBN = WORK_TYPES.filter((jenis) => !jenis.eligible);

const PENJELASAN_STATUS: Record<SubmissionStatus, string> = {
  draft: "Pengajuan sedang disiapkan dan belum dikirim.",
  submitted: "Sudah dikirim, menunggu pemeriksaan verifikator.",
  under_review: "Sedang diperiksa oleh tim verifikasi.",
  needs_revision: "Perlu perbaikan — catatan revisi dikirim ke pemohon.",
  resubmitted: "Revisi telah dikirim ulang dan menunggu pemeriksaan.",
  approved_for_processing:
    "Disetujui untuk diproses lebih lanjut (belum berarti ISBN diterbitkan).",
  submitted_to_perpusnas:
    "Sudah dikirim ke Perpusnas, menunggu nomor ISBN ditetapkan.",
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
    <div className="mb-7 max-w-3xl">
      <p className="text-sm font-medium text-press-blue">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">{judul}</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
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

export default async function AjukanIsbnPage() {
  const user = await getCurrentUser();
  const isAdmin = user?.role === "admin" || user?.role === "super_admin";

  const akun = isAdmin
    ? { href: "/admin", label: "Buka meja admin" }
    : user
      ? { href: "/isbn/dashboard", label: "Buka dashboard" }
      : { href: "/daftar", label: "Daftar sekarang" };

  return (
    <>
      <section className="border-b border-border bg-sheet">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:py-16">
          <div className="rise-in max-w-3xl">
            <Badge variant="secondary" className="gap-1.5">
              <ShieldCheck className="size-3.5" />
              Platform independen, bukan portal resmi Perpusnas
            </Badge>

            <h1 className="mt-4 max-w-[20ch] text-4xl leading-tight font-semibold sm:text-5xl">
              Kelola pengajuan ISBN buku Anda dengan tertib.
            </h1>

            <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-muted-foreground">
              LPTI-ISBN membantu penulis dan penerbit menyiapkan pengajuan
              ISBN, mengunggah dokumen persyaratan, dan memantau proses
              verifikasi — lengkap dengan riwayat setiap perubahan status.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button size="cta" render={<Link href={akun.href} />}>
                {akun.label}
                <ArrowRight />
              </Button>
              {user ? null : (
                <Button
                  variant="outline"
                  size="cta"
                  render={<Link href="/masuk?redirect=/isbn/dashboard" />}
                >
                  Masuk
                </Button>
              )}
              <Button
                variant="ghost"
                size="cta"
                render={<Link href="#alur" />}
              >
                Lihat alur pengajuan
              </Button>
            </div>

            <p className="mt-5 max-w-[58ch] text-sm leading-relaxed text-muted-foreground">
              Nomor ISBN tidak pernah dibuat otomatis oleh sistem — hanya
              dicatat oleh admin setelah ditetapkan secara sah.
            </p>
          </div>
        </div>
      </section>

      <section id="alur" className="scroll-mt-24 border-b border-border">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:py-16">
          <JudulSeksi
            eyebrow="Alur pengajuan"
            judul="Empat langkah dari naskah hingga pencatatan ISBN"
            deskripsi="Setiap tahap tercatat otomatis dalam histori status, sehingga Anda selalu tahu posisi pengajuan."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LANGKAH.map((langkah, index) => {
              const Icon = langkah.icon;

              return (
                <div
                  key={langkah.judul}
                  className="rounded-lg border border-border bg-card p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex size-9 items-center justify-center rounded-md bg-accent text-accent-foreground">
                      <Icon className="size-4" />
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">
                      Langkah {index + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base leading-snug font-semibold">
                    {langkah.judul}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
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
            eyebrow="Persyaratan dokumen"
            judul="Dokumen yang umumnya disiapkan"
            deskripsi="Daftar pastinya muncul saat kamu mengisi pengajuan dan bisa diperbarui admin."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            {DOKUMEN.map((syarat) => (
              <div
                key={syarat.nama}
                className="rounded-lg border border-border bg-card p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-base leading-snug font-semibold">
                    {syarat.nama}
                  </h3>
                  <Badge variant="outline" className="shrink-0">
                    {syarat.wajib ? "Wajib" : "Opsional"}
                  </Badge>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {syarat.ket}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 max-w-3xl">
            <h3 className="text-base font-semibold">
              Karya yang tidak dapat ISBN
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Perpusnas hanya memberi ISBN untuk buku yang disebarluaskan ke
              umum. Jenis berikut tidak bisa diajukan:
            </p>
            <ul className="mt-3 grid list-disc gap-x-8 gap-y-1.5 pl-5 text-sm text-muted-foreground sm:grid-cols-2">
              {TIDAK_DAPAT_ISBN.map((jenis) => (
                <li key={jenis.value}>{jenis.label}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="status" className="border-b border-border">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:py-16">
          <JudulSeksi
            eyebrow="Pelacakan status"
            judul="Status yang dilalui setiap pengajuan"
            deskripsi="Perubahan status hanya terjadi melalui transisi yang sah dan tercatat dalam histori beserta pelakunya."
          />
          <div className="grid gap-3 sm:grid-cols-2">
            {STATUS_ORDER.map((status) => (
              <div
                key={status}
                className="flex items-start gap-3 rounded-lg border border-border bg-card p-4"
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

      <section>
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:py-14">
          <div className="rounded-xl border border-border bg-accent p-6 sm:p-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-2xl font-semibold sm:text-3xl">
                  {user
                    ? isAdmin
                      ? "Pantau pengajuan dari meja admin."
                      : "Lanjutkan pengajuanmu."
                    : "Siap mengajukan buku Anda?"}
                </h2>
                <p className="mt-2 max-w-[55ch] text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {user
                    ? isAdmin
                      ? "Meja ISBN memuat pengajuan masuk, daftar pemohon, dan laporan verifikasi."
                      : "Dashboard pemohon menampilkan status pengajuan dan catatan terbaru."
                    : "Buat akun pemohon, siapkan dokumen, dan lacak prosesnya hingga pencatatan ISBN."}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button size="cta" render={<Link href={akun.href} />}>
                  {akun.label}
                  <ArrowRight />
                </Button>
                {user ? null : (
                  <Button
                    size="cta"
                    variant="outline"
                    className="bg-sheet"
                    render={<Link href="/masuk?redirect=/isbn/dashboard" />}
                  >
                    Masuk
                  </Button>
                )}
              </div>
            </div>

            <p className="mt-6 flex items-start gap-2 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
              <PenLine className="mt-0.5 size-3.5 shrink-0" />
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
