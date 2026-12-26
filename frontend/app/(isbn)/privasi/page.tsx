import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Data apa yang dikumpulkan LPTI-ISBN, dipakai untuk apa, dan siapa yang bisa melihatnya.",
};

/**
 * Bila makna isinya berubah, ubah juga `version` di backend/config/privacy.php
 * supaya pemohon diminta menyetujui versi baru.
 */
const BERLAKU_SEJAK = "26 Desember 2026";

/** Kontak permintaan data. Kosong = arahkan ke admin LPTI. */
const KONTAK = process.env.PRIVACY_CONTACT_EMAIL;

const LAYANAN = [
  { nama: "Vercel", guna: "menampilkan web ini" },
  { nama: "Render", guna: "menjalankan server aplikasi, di Singapura" },
  {
    nama: "Neon",
    guna: "menyimpan data akun dan data pengajuan, di Singapura",
  },
  { nama: "Backblaze", guna: "menyimpan dokumen yang diunggah, di Eropa" },
  { nama: "Brevo", guna: "mengirim email pemberitahuan" },
];

function Bagian({
  judul,
  children,
}: {
  judul: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-semibold">{judul}</h2>
      <div className="space-y-3 text-base leading-relaxed text-muted-foreground [&_li]:pl-1 [&_strong]:font-medium [&_strong]:text-foreground [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}

export default function PrivasiPage() {
  return (
    <article className="mx-auto w-full max-w-3xl space-y-10 px-4 py-14 sm:py-16">
      <header className="space-y-3">
        <h1 className="text-3xl font-semibold sm:text-4xl">
          Kebijakan privasi
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Halaman ini menjelaskan data apa yang kami simpan saat kamu
          mengajukan ISBN, dipakai untuk apa, dan siapa yang bisa melihatnya.
        </p>
        <p className="text-sm text-muted-foreground">
          Berlaku sejak {BERLAKU_SEJAK}
        </p>
      </header>

      <Bagian judul="Data yang kami simpan">
        <ul>
          <li>
            <strong>Data akun:</strong> nama, email, jenis pemohon, serta nomor
            telepon, alamat, dan nama penerbit kalau kamu mengisinya. Password
            disimpan dalam bentuk teracak, jadi kami tidak bisa membacanya.
          </li>
          <li>
            <strong>Data buku:</strong> judul, penulis, penerbit, dan rincian
            lain yang kamu isi di pengajuan.
          </li>
          <li>
            <strong>Dokumen:</strong> berkas yang kamu unggah, termasuk KTP
            atau surat keterangan, surat pernyataan, sinopsis, dan isi buku.
          </li>
          <li>
            <strong>Catatan aktivitas:</strong> waktu masuk, perubahan status,
            dan alamat IP, untuk keamanan dan penelusuran masalah.
          </li>
        </ul>
        <p>
          Kami memakai satu cookie supaya kamu tetap masuk sampai 7 hari. Tidak
          ada cookie iklan atau pelacak.
        </p>
      </Bagian>

      <Bagian judul="Dipakai untuk apa">
        <ul>
          <li>Memeriksa kelengkapan dan kebenaran pengajuanmu.</li>
          <li>Meneruskan pengajuan yang disetujui ke Perpusnas.</li>
          <li>Memberi tahu kamu lewat web dan email saat status berubah.</li>
          <li>Menjaga keamanan akun dan membuat laporan internal.</li>
        </ul>
        <p>Data kamu tidak dijual dan tidak dipakai untuk iklan.</p>
      </Bagian>

      <Bagian judul="Siapa yang bisa melihat">
        <ul>
          <li>
            <strong>Admin dan verifikator LPTI</strong>, untuk memeriksa
            pengajuan. Pemohon lain tidak bisa melihat data atau dokumenmu.
          </li>
          <li>
            <strong>Perpusnas</strong>, untuk data yang diperlukan dalam
            pengajuan ISBN.
          </li>
          <li>
            <strong>Penyedia layanan teknis</strong> yang menjalankan web ini:
            <ul className="mt-2">
              {LAYANAN.map((l) => (
                <li key={l.nama}>
                  {l.nama}: {l.guna}
                </li>
              ))}
            </ul>
          </li>
        </ul>
        <p>
          Karena memakai layanan tersebut, data dan dokumenmu tersimpan di
          server di luar Indonesia.
        </p>
      </Bagian>

      <Bagian judul="Berapa lama disimpan">
        <p>
          Data dan dokumenmu, termasuk KTP, disimpan pihak kampus sampai kamu
          meminta penghapusan. Tidak ada penghapusan otomatis.
        </p>
        <p>
          Setelah permintaan dipenuhi, akun, semua pengajuan, dan dokumenmu
          dihapus permanen dari web ini. Yang tersisa hanya catatan tanpa nama
          berisi nomor pengajuan dan nomor ISBN. Data yang sudah diteruskan ke
          Perpusnas tidak ikut terhapus.
        </p>
      </Bagian>

      <Bagian judul="Hak kamu">
        <ul>
          <li>Melihat dan memperbaiki data akun di halaman profil.</li>
          <li>
            Menghapus pengajuan yang masih draft beserta dokumennya, kapan
            saja.
          </li>
          <li>
            Meminta salinan, perbaikan, atau penghapusan data lain yang kami
            simpan.
          </li>
          <li>
            Menarik persetujuan. Pengajuan yang belum selesai tidak bisa kami
            lanjutkan setelah itu.
          </li>
        </ul>
        <p>
          Hak ini diatur dalam UU No. 27 Tahun 2022 tentang Pelindungan Data
          Pribadi.
        </p>
      </Bagian>

      <Bagian judul="Hubungi kami">
        <p>
          Untuk pertanyaan atau permintaan soal datamu,{" "}
          {KONTAK ? (
            <>
              kirim email ke{" "}
              <a
                href={`mailto:${KONTAK}`}
                className="font-medium text-press-blue underline underline-offset-4"
              >
                {KONTAK}
              </a>
              .
            </>
          ) : (
            "hubungi admin LPTI."
          )}
        </p>
        <p>
          Kalau isi halaman ini berubah secara berarti, kami akan meminta
          persetujuanmu lagi.
        </p>
      </Bagian>
    </article>
  );
}
