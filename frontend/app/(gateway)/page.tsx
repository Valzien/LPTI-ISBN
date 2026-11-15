import {
  ArrowRight,
  BookOpen,
  Check,
  FileText,
  ShieldCheck,
  Stamp,
} from "lucide-react";
import Link from "next/link";

import { IsbnMark } from "@/components/isbn-mark";
import { PressMark } from "@/components/press-mark";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Gerbang layanan",
  description:
    "Pilih layanan yang kamu butuhkan: pengajuan ISBN atau toko buku Unpam Press.",
};

const LANGKAH_ISBN = [
  { label: "Pengajuan dikirim", state: "selesai" },
  { label: "Dokumen diperiksa", state: "aktif" },
  { label: "Disetujui untuk diproses", state: "menunggu" },
  { label: "Nomor ISBN dicatat", state: "menunggu" },
];

const POIN_ISBN = [
  "Alur dan syarat jelas",
  "Dokumen disimpan privat",
  "Status bisa dilacak",
];

const POIN_TOKO = [
  "Katalog buku kampus",
  "Checkout tanpa akun",
  "Transfer manual dan lacak pesanan",
];

export default function GatewayPage() {
  return (
    <>
      <section className="border-b border-border bg-sheet">
        <div className="rise-in mx-auto w-full max-w-6xl px-4 py-14 sm:py-16 lg:py-20">
          <p className="text-sm font-medium text-press-blue">
            Gerbang layanan kampus
          </p>
          <h1 className="mt-3 max-w-[16ch] text-4xl leading-[1.05] font-semibold tracking-[-0.03em] sm:text-5xl">
            Dua layanan, satu pintu.
          </h1>
          <p className="mt-5 max-w-[58ch] text-base leading-relaxed text-muted-foreground">
            Urus ISBN naskahmu atau beli buku terbitan Unpam Press. Pilih
            layanan yang kamu butuhkan — masing-masing punya alur dan tampilan
            sendiri.
          </p>
        </div>
      </section>

      <section className="border-b border-border bg-paper">
        <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:py-12">
          <div className="grid gap-5 lg:grid-cols-2">
            <article className="flex flex-col rounded-lg border border-border bg-sheet p-6 sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <IsbnMark className="size-9 shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Untuk penulis dan dosen
                    </p>
                    <h2 className="mt-0.5 text-xl font-semibold">
                      Layanan ISBN
                    </h2>
                  </div>
                </div>
                <FileText className="size-5 text-muted-foreground" />
              </div>

              <p className="mt-4 max-w-[48ch] text-sm leading-relaxed text-muted-foreground">
                Ajukan ISBN, unggah dokumen, dan pantau verifikasi dalam satu
                alur.
              </p>

              <div className="mt-5 border-t border-border pt-4">
                <p className="text-xs font-medium text-muted-foreground">
                  Contoh alur status
                </p>
                <ol className="mt-3 space-y-2.5">
                  {LANGKAH_ISBN.map((langkah) => (
                    <li key={langkah.label} className="flex items-center gap-2.5">
                      <span
                        className={
                          langkah.state === "selesai"
                            ? "flex size-5 shrink-0 items-center justify-center rounded-full bg-press-blue text-white"
                            : langkah.state === "aktif"
                              ? "flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-press-blue bg-sheet"
                              : "flex size-5 shrink-0 items-center justify-center rounded-full border border-border bg-sheet"
                        }
                      >
                        {langkah.state === "selesai" ? (
                          <Check className="size-3" />
                        ) : null}
                        {langkah.state === "aktif" ? (
                          <span className="size-1.5 rounded-full bg-press-blue" />
                        ) : null}
                      </span>
                      <span
                        className={
                          langkah.state === "menunggu"
                            ? "text-sm text-muted-foreground"
                            : "text-sm font-medium"
                        }
                      >
                        {langkah.label}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              <ul className="mt-5 space-y-2">
                {POIN_ISBN.map((poin) => (
                  <li key={poin} className="flex items-center gap-2 text-sm">
                    <ShieldCheck className="size-4 shrink-0 text-press-blue" />
                    {poin}
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-6">
                <Button size="cta" render={<Link href="/isbn" />}>
                  Buka Layanan ISBN
                  <ArrowRight />
                </Button>
              </div>
            </article>

            <article className="flex flex-col rounded-lg border border-border bg-sheet p-6 sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <PressMark className="size-9 shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Untuk pembaca
                    </p>
                    <h2 className="mt-0.5 text-xl font-semibold">
                      Toko Unpam Press
                    </h2>
                  </div>
                </div>
                <BookOpen className="size-5 text-muted-foreground" />
              </div>

              <p className="mt-4 max-w-[48ch] text-sm leading-relaxed text-muted-foreground">
                Beli buku terbitan kampus langsung dari penerbitnya.
              </p>

              <div className="mt-5 border-t border-border pt-4">
                <div className="flex items-end gap-2.5" aria-hidden="true">
                  <div className="flex h-28 w-20 flex-col justify-between rounded-sm bg-accent p-2.5">
                    <span className="text-[0.5625rem] font-medium">
                      Unpam Press
                    </span>
                    <span className="text-[0.625rem] leading-tight font-semibold">
                      Buku kampus
                    </span>
                  </div>
                  <div className="flex h-36 w-24 flex-col justify-between rounded-sm bg-press-blue p-3 text-white">
                    <span className="text-[0.5625rem] font-medium">
                      Unpam Press
                    </span>
                    <span className="text-xs leading-tight font-semibold">
                      Terbitan kampus
                    </span>
                    <span className="text-[0.5625rem] opacity-80">
                      Langsung dari penerbit
                    </span>
                  </div>
                  <div className="flex h-28 w-20 flex-col justify-between rounded-sm bg-ink p-2.5 text-paper">
                    <span className="text-[0.5625rem] font-medium">
                      Unpam Press
                    </span>
                    <span className="text-[0.625rem] leading-tight font-semibold">
                      Katalog buku
                    </span>
                  </div>
                </div>
              </div>

              <ul className="mt-5 space-y-2">
                {POIN_TOKO.map((poin) => (
                  <li key={poin} className="flex items-center gap-2 text-sm">
                    <Stamp className="size-4 shrink-0 text-press-blue" />
                    {poin}
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-6">
                <Button
                  size="cta"
                  variant="outline"
                  render={<Link href="/toko" />}
                >
                  Buka toko
                  <ArrowRight />
                </Button>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section id="tentang" className="scroll-mt-24 border-b border-border bg-sheet">
        <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-12 sm:py-14 lg:grid-cols-[1fr_1fr] lg:gap-12">
          <div>
            <h2 className="text-2xl leading-tight font-semibold sm:text-3xl">
              LPTI-ISBN x Unpam Press
            </h2>
            <p className="mt-3 max-w-[58ch] text-sm leading-relaxed text-muted-foreground sm:text-base">
              Halaman Penghubung untuk dua layanan kampus: pengajuan ISBN dan
              toko buku Unpam Press. LPTI-ISBN adalah sistem internal kampus
              yang memfasilitasi pengajuan ISBN bagi penulis dan dosen,
              sementara Unpam Press adalah penerbit kampus yang menyediakan
              katalog buku untuk pembaca.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-paper p-5">
            <p className="text-sm font-semibold">Catatan penting</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              LPTI-ISBN bukan portal resmi Perpustakaan Nasional Republik
              Indonesia (Perpusnas). Nomor ISBN hanya dicatat setelah ditetapkan
              secara sah oleh pihak yang berwenang — sistem tidak menerbitkan
              nomor secara otomatis.
            </p>
          </div>
        </div>
      </section>

      <section id="bantuan" className="scroll-mt-24">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 py-12 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold">Butuh bantuan?</h2>
            <p className="mt-1.5 max-w-[58ch] text-sm leading-relaxed text-muted-foreground">
              Mulai dari halaman layanan yang sesuai. Panduan pengajuan dan
              cara belanja tersedia di masing-masing area.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" render={<Link href="/isbn/panduan" />}>
              Panduan ISBN
              <ArrowRight />
            </Button>
            <Button variant="outline" render={<Link href="/toko/katalog" />}>
              Katalog buku
              <ArrowRight />
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
