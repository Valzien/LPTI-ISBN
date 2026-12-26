import {
  ArrowRight,
  ClipboardList,
  FileCheck,
  FileUp,
  ShieldCheck,
  Stamp,
  UserPlus,
} from "lucide-react";
import Link from "next/link";

import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/session";
import { STATUS_META, STATUS_ORDER } from "@/lib/status";
import type { SubmissionStatus } from "@/lib/types";

export const metadata = {
  description:
    "Ajukan ISBN, unggah dokumen persyaratan, dan pantau verifikasi dalam satu alur yang jelas.",
};

const LANGKAH = [
  {
    judul: "Daftar akun pemohon",
    isi: "Buat akun dengan data diri yang valid untuk mulai mengajukan.",
    icon: UserPlus,
  },
  {
    judul: "Isi data dan unggah dokumen",
    isi: "Lengkapi data buku lalu unggah dokumen persyaratan yang berlaku.",
    icon: FileUp,
  },
  {
    judul: "Verifikasi admin",
    isi: "Tim memeriksa kelengkapan dan mengirim catatan bila perlu revisi.",
    icon: ClipboardList,
  },
  {
    judul: "Pencatatan ISBN",
    isi: "Pengajuan diteruskan ke Perpusnas, lalu nomor yang sah dicatat admin.",
    icon: Stamp,
  },
];

const PERSYARATAN = [
  "KTP penulis atau surat keterangan penerbit",
  "Surat pernyataan keaslian naskah",
  "Halaman judul, balik halaman judul, kata pengantar, dan daftar isi",
  "Sinopsis buku",
  "Dummy buku bila sudah ada",
];

const PENJELASAN_STATUS: Record<SubmissionStatus, string> = {
  draft: "Pengajuan sedang disiapkan dan belum dikirim.",
  submitted: "Sudah dikirim, menunggu pemeriksaan verifikator.",
  under_review: "Sedang diperiksa oleh tim verifikasi.",
  needs_revision: "Perlu perbaikan — catatan revisi dikirim ke pemohon.",
  resubmitted: "Revisi telah dikirim ulang dan menunggu pemeriksaan.",
  approved_for_processing:
    "Disetujui untuk diproses (belum berarti ISBN diterbitkan).",
  submitted_to_perpusnas:
    "Sudah dikirim ke Perpusnas, menunggu nomor ISBN ditetapkan.",
  isbn_assigned: "Nomor ISBN yang sah telah dicatat oleh admin.",
  rejected: "Pengajuan ditolak beserta alasannya.",
};

const PANEL_LANGKAH = [
  { label: "Diajukan", keterangan: "Selesai", state: "selesai" },
  { label: "Dalam verifikasi", keterangan: "Sedang berjalan", state: "aktif" },
  { label: "Disetujui untuk diproses", keterangan: "Menunggu", state: "menunggu" },
  { label: "Diajukan ke Perpusnas", keterangan: "Menunggu", state: "menunggu" },
  { label: "ISBN dicatat", keterangan: "Menunggu", state: "menunggu" },
];

export default async function IsbnPage() {
  const user = await getCurrentUser();
  const isAdmin = user?.role === "admin" || user?.role === "super_admin";

  const akun = isAdmin
    ? { href: "/admin", label: "Buka meja admin" }
    : user
      ? { href: "/isbn/dashboard", label: "Buka dashboard" }
      : { href: "/daftar", label: "Mulai pengajuan" };

  return (
    <>
      <section className="border-b border-border bg-sheet">
        <div className="rise-in mx-auto w-full max-w-6xl px-4 py-14 sm:py-16 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
            <div>
              <p className="text-sm font-medium text-press-blue">
                Layanan penerbitan ISBN
              </p>
              <h1 className="mt-3 max-w-[18ch] text-4xl leading-[1.05] font-semibold tracking-[-0.03em] sm:text-5xl">
                Urus ISBN naskahmu dengan alur yang jelas.
              </h1>
              <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-muted-foreground">
                Ajukan ISBN, unggah dokumen persyaratan, dan pantau proses
                verifikasi. Setiap perubahan status tercatat, jadi kamu selalu
                tahu posisi pengajuan.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Button size="cta" render={<Link href={akun.href} />}>
                  {akun.label}
                  <ArrowRight />
                </Button>
                <Button
                  size="cta"
                  variant="outline"
                  render={<Link href="#alur" />}
                >
                  Lihat alur
                </Button>
              </div>

              <p className="mt-5 flex max-w-[58ch] items-start gap-2 text-sm leading-relaxed text-muted-foreground">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-press-blue" />
                Platform independen, bukan portal resmi Perpusnas. Nomor ISBN
                hanya dicatat setelah ditetapkan secara sah.
              </p>
            </div>

            <div className="rounded-lg border border-border bg-paper p-5 shadow-[0_1px_2px_color-mix(in_oklab,var(--ink)_4%,transparent)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold">Contoh status pengajuan</p>
                <StatusBadge status="under_review" />
              </div>

              <div className="mt-4 border-t border-border pt-4">
                <p className="font-mono text-xs text-muted-foreground">
                  ISBN-2026-0142
                </p>
                <p className="mt-1 text-base leading-snug font-semibold">
                  Metodologi penelitian sosial
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Penulis · Penerbit kampus
                </p>
              </div>

              <ol className="mt-5 space-y-0">
                {PANEL_LANGKAH.map((langkah, index) => (
                  <li key={langkah.label} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <span
                        className={
                          langkah.state === "selesai"
                            ? "flex size-6 shrink-0 items-center justify-center rounded-full bg-press-blue text-xs font-semibold text-white"
                            : langkah.state === "aktif"
                              ? "flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-press-blue bg-sheet"
                              : "flex size-6 shrink-0 items-center justify-center rounded-full border border-border bg-sheet"
                        }
                      >
                        {langkah.state === "selesai" ? (
                          "✓"
                        ) : langkah.state === "aktif" ? (
                          <span className="size-2 rounded-full bg-press-blue" />
                        ) : (
                          <span className="size-1.5 rounded-full bg-border" />
                        )}
                      </span>
                      {index < PANEL_LANGKAH.length - 1 ? (
                        <span className="my-1 h-6 w-px bg-border" />
                      ) : null}
                    </div>
                    <div className="pb-3">
                      <p
                        className={
                          langkah.state === "menunggu"
                            ? "text-sm text-muted-foreground"
                            : "text-sm font-medium"
                        }
                      >
                        {langkah.label}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {langkah.keterangan}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <p className="border-t border-border pt-3 text-xs text-muted-foreground">
                Tampilan contoh, bukan data pengajuan nyata.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="alur" className="scroll-mt-24 border-b border-border">
        <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:py-14">
          <div className="max-w-3xl">
            <h2 className="text-2xl leading-tight font-semibold sm:text-3xl">
              Empat langkah dari naskah hingga pencatatan ISBN
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Setiap tahap tercatat otomatis dalam histori status pengajuan.
            </p>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button variant="outline" render={<Link href="/isbn/panduan" />}>
              Baca alur dan persyaratan lengkap
              <ArrowRight />
            </Button>
            {user ? null : (
              <Button variant="ghost" render={<Link href="/masuk?redirect=/isbn/dashboard" />}>
                Sudah punya akun? Masuk
              </Button>
            )}
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-sheet">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 sm:py-14 lg:grid-cols-[1fr_1fr]">
          <div>
            <h2 className="text-2xl leading-tight font-semibold sm:text-3xl">
              Dokumen yang umumnya disiapkan
            </h2>
            <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-muted-foreground sm:text-base">
              Daftar persyaratan dikelola admin dan dapat berubah. Periksa
              halaman panduan sebelum mengunggah.
            </p>
            <Button
              variant="outline"
              className="mt-5"
              render={<Link href="/isbn/panduan#persyaratan" />}
            >
              Lihat detail persyaratan
              <ArrowRight />
            </Button>
          </div>

          <ul className="space-y-2.5">
            {PERSYARATAN.map((syarat) => (
              <li
                key={syarat}
                className="flex items-start gap-2.5 rounded-md border border-border bg-paper p-3.5 text-sm"
              >
                <FileCheck className="mt-0.5 size-4 shrink-0 text-press-blue" />
                {syarat}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-b border-border">
        <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:py-14">
          <div className="max-w-3xl">
            <h2 className="text-2xl leading-tight font-semibold sm:text-3xl">
              Delapan status resmi pengajuan
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Status hanya berubah melalui transisi yang sah dan tercatat
              beserta pelakunya.
            </p>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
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
            Label mengikuti definisi status di backend. Status{" "}
            {STATUS_META.approved_for_processing.label.toLowerCase()} belum
            berarti nomor ISBN sudah terbit.
          </p>
        </div>
      </section>

      <section>
        <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:py-14">
          <div className="rounded-lg border border-border bg-accent p-6 sm:p-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-2xl font-semibold sm:text-3xl">
                  {user
                    ? isAdmin
                      ? "Pantau pengajuan dari meja admin."
                      : "Lanjutkan pengajuanmu."
                    : "Siap mengajukan bukumu?"}
                </h2>
                <p className="mt-2 max-w-[55ch] text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {user
                    ? isAdmin
                      ? "Meja ISBN memuat pengajuan masuk, daftar pemohon, dan laporan verifikasi."
                      : "Dashboard pemohon menampilkan status pengajuan dan catatan terbaru."
                    : "Buat akun pemohon, siapkan dokumen, lalu ajukan. Pantau verifikasi dari dashboard."}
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
          </div>
        </div>
      </section>
    </>
  );
}
