# Prompt Stitch AI — Pisahkan LPTI-ISBN dan Unpam Press Store

Dokumen ini berisi draft prompt untuk Google Stitch. Belum ada perubahan kode.
Gunakan prompt secara berurutan: design system + gateway, lalu masing-masing produk,
lalu satu prompt penyelarasan.

Asumsi:
- Satu domain, dua area terpisah: `/isbn` dan `/toko`; `/` hanya gateway.
- Tidak ada header/nav gabungan yang mencampur kedua layanan.
- Dua produk memakai fondasi visual yang sama, tetapi komposisi dan fokusnya berbeda.
- Copy UI dalam Bahasa Indonesia casual sopan.

---

## Prompt 1 — Design system + gateway

```text
Kamu adalah desainer produk senior. Rancang design system dan halaman gateway untuk dua produk digital kampus yang terpisah:

1. LPTI-ISBN — layanan pengajuan dan pemantauan ISBN.
2. Unpam Press Store — toko buku terbitan Unpam Press.

Keduanya bukan satu aplikasi dengan dua tab. Keduanya produk mandiri dengan header, navigasi, footer, dan alur sendiri. Satu-satunya tempat kedua produk muncul bersama adalah halaman gateway di "/".

Buat design system ringkas dan 2 layar gateway (desktop 1440px dan mobile 390px).

FONDASI VISUAL
- Nuansa: tenang, institusional, kredibel, seperti web resmi universitas yang modern. Bukan marketplace ramai, bukan startup yang berteriak, bukan desain cetak/editorial yang penuh ornamen.
- Permukaan: putih bersih dan abu-abu sangat muda yang dingin.
- Teks: nyaris hitam. Aksen: satu biru kampus untuk tombol utama, link, dan fokus.
- Merah hanya untuk error, bahaya, dan stok habis.
- Tipografi: Archivo untuk teks dan judul. Geist Mono hanya untuk kode, nomor pesanan, dan ISBN. Jangan pakai mono untuk label, navigasi, atau breadcrumb.
- Sudut: 6px untuk kontrol, 8–10px untuk kartu. Tidak ada sudut siku di semua sisi, tidak ada pill besar.
- Label, tombol, dan judul memakai sentence case. Tidak ada all-caps.
- Bayangan sangat tipis. Tidak ada gradient, glassmorphism, glow, atau tekstur dekoratif.
- Ikon: line icon sederhana, konsisten, ukuran 16–20px.

GATEWAY "/"
Tujuan: penghubung, bukan landing page marketing panjang.

Header:
- Kiri: wordmark "LPTI × Unpam Press" dengan tanda buku sederhana. Bukan logo resmi.
- Kanan: tautan "Bantuan" dan "Tentang". Tanpa menu ISBN/Toko.

Hero:
- Judul: "Dua layanan, satu pintu."
- Subjudul: "Urus ISBN naskahmu atau beli buku terbitan Unpam Press. Pilih layanan yang kamu butuhkan."
- Tanpa gambar stok. Tanpa testimoni. Tanpa angka palsu.

Dua kartu besar bersebelahan di desktop, bertumpuk di mobile:
Kartu 1 — Layanan ISBN
- Label kecil: "Untuk penulis dan dosen"
- Judul: "Layanan ISBN"
- Deskripsi: "Ajukan ISBN, unggah dokumen, dan pantau verifikasi dalam satu alur."
- Tiga poin: "Alur dan syarat jelas", "Dokumen disimpan privat", "Status bisa dilacak"
- Tombol utama: "Buka Layanan ISBN"
- Visual: ilustrasi garis dokumen dan timeline status, bukan sampul buku.

Kartu 2 — Toko Buku
- Label kecil: "Untuk pembaca"
- Judul: "Toko Unpam Press"
- Deskripsi: "Beli buku terbitan kampus langsung dari penerbitnya."
- Tiga poin: "Katalog buku kampus", "Checkout tanpa akun", "Transfer manual dan lacak pesanan"
- Tombol utama: "Buka Toko"
- Visual: satu sampul buku tipografis atau tumpukan sampul tipis, bukan ilustrasi toko.

Footer:
- Disclaimer: "LPTI-ISBN bukan portal resmi Perpusnas. Nomor ISBN dicatat setelah ditetapkan secara sah."
- Copyright dan tautan bantuan.

ATURAN
- Gateway hanya punya dua tujuan utama: /isbn dan /toko.
- Jangan buat header gabungan yang berisi menu Beranda, Katalog, Ajukan ISBN, Keranjang dalam satu baris.
- Jangan menampilkan katalog produk di gateway. Cukup dua kartu layanan.
- Tampilkan versi desktop dan mobile.
```

---

## Prompt 2 — Aplikasi LPTI-ISBN

```text
Rancang aplikasi web mandiri bernama LPTI-ISBN, terpisah dari toko buku. Ini layanan administrasi pengajuan ISBN untuk penulis, dosen, dan penerbit kampus.

Gunakan fondasi visual dari design system sebelumnya: putih, abu dingin, tinta nyaris hitam, satu aksen biru, Archivo, sudut 6–10px, label sentence case. Nuansa: tenang, tertib, administratif, tidak birokratis.

POSISI PRODUK
- Fokus: alur pengajuan, persyaratan dokumen, verifikasi, status, dan riwayat.
- Bukan toko. Tidak ada katalog buku, harga, keranjang, atau checkout.
- Header dan footer milik LPTI-ISBN sendiri.
- Tautan ke toko hanya boleh muncul sebagai tautan kecil di footer: "Toko Unpam Press ↗".

HEADER
- Kiri: wordmark "LPTI-ISBN" dengan descriptor "Layanan Penerbitan ISBN".
- Navigasi: Beranda, Alur & Persyaratan, Status, Masuk.
- Kanan: tombol "Mulai pengajuan" (biru) dan tautan "Masuk" bila belum login.
- Mobile: menu sheet dari kanan. Tanpa ikon keranjang.

HALAMAN YANG DIBUAT

1. Beranda /isbn
- Hero dua kolom.
- Kiri: judul "Urus ISBN naskahmu dengan alur yang jelas." Subjudul singkat tentang pengajuan, verifikasi, dan pencatatan ISBN. Tombol "Mulai pengajuan" dan "Lihat alur".
- Kanan: panel status contoh yang menunjukkan langkah Diajukan → Verifikasi → Disetujui → ISBN dicatat. Panel ini harus terlihat seperti bagian produk, bukan ilustrasi dekoratif.
- Di bawah hero: tiga langkah utama dengan ikon garis, daftar persyaratan dokumen ringkas, penjelasan delapan status dalam kartu kecil, dan strip disclaimer.
- Jangan memakai angka edisi, tanda registrasi, grid cetak, atau label mono uppercase.

2. Alur & Persyaratan /isbn/panduan
- Penjelasan empat tahap: daftar akun, isi data buku dan unggah dokumen, verifikasi admin, pencatatan ISBN.
- Checklist dokumen: KTP/surat penerbit, surat pernyataan keaslian, sinopsis, contoh isi/sampul.
- Catatan bahwa daftar persyaratan dikelola admin dan bisa berubah.
- CTA "Mulai pengajuan" di akhir.

3. Masuk /isbn/masuk dan Daftar /isbn/daftar
- Form sederhana satu kolom, lebar maksimal 28rem, di tengah.
- Jelaskan manfaat akun: riwayat pengajuan, catatan revisi, notifikasi.
- Tanpa ilustrasi besar.

4. Dashboard pemohon /isbn/dashboard
- Sidebar kiri: Dashboard, Pengajuan Saya, Notifikasi, Profil.
- Top bar: breadcrumb, lonceng notifikasi, avatar, nama, role.
- Konten: sapaan, empat kartu statistik ringkas, daftar pengajuan terbaru dengan badge status, dan panel "Langkah berikutnya" yang menonjolkan satu aksi.
- Gunakan tabel atau daftar bersih, bukan kartu-kartu kecil berlebihan.

5. Daftar pengajuan /isbn/pengajuan
- Filter pencarian, status, dan tanggal.
- Daftar baris dengan nomor pengajuan, judul buku, penulis, tanggal diperbarui, dan badge status.
- Pagination sederhana.
- Empty state jelas dengan CTA membuat pengajuan.

6. Detail pengajuan /isbn/pengajuan/[id]
- Header: nomor pengajuan, judul, badge status, tombol ubah bila masih draft/revisi.
- Ringkasan data buku.
- Panel catatan revisi bila ada, dengan latar kuning lembut.
- Timeline status vertikal: waktu, status, pelaku, catatan.
- Daftar dokumen dengan status pemeriksaan dan tombol unduh.
- Aksi yang tersedia sesuai status, jangan tampilkan aksi yang tidak relevan.

7. Form pengajuan /isbn/pengajuan/baru
- Form panjang yang dibagi menjadi bagian: Data Buku, Data Penulis/Penerbit, Dokumen, Tinjau.
- Progress indicator sederhana di atas.
- Input, select, textarea, upload file dengan ukuran 40–44px.
- Tombol "Simpan draft" dan "Ajukan ke verifikator".
- Mobile: satu kolom, tombol aksi lengket di bawah.

8. Notifikasi /isbn/notifikasi dan Profil /isbn/profil
- Daftar notifikasi dengan penanda belum dibaca dan tautan ke pengajuan.
- Profil: data diri, kontak, alamat, tombol simpan.

ATURAN
- Jangan mencampur menu toko ke navigasi utama.
- Jangan memakai warna merah untuk status normal.
- Jangan memakai istilah "Meja ISBN", "Studio", atau penomoran menu 01/02.
- Semua teks UI dalam Bahasa Indonesia casual sopan.
- Tampilkan desktop 1440px dan mobile 390px untuk Beranda, Dashboard, Daftar, Detail, dan Form.
```

---

## Prompt 3 — Aplikasi Unpam Press Store

```text
Rancang aplikasi web mandiri bernama Unpam Press Store, terpisah dari layanan ISBN. Ini toko buku kampus resmi untuk buku terbitan Unpam Press.

Gunakan fondasi visual yang sama: putih, abu dingin, tinta nyaris hitam, satu aksen biru, Archivo, sudut 6–10px, label sentence case. Namun komposisi harus terasa seperti toko buku yang tenang dan kredibel: sampul buku menjadi fokus, bukan ilustrasi layanan.

POSISI PRODUK
- Fokus: katalog, pencarian, detail buku, keranjang, checkout tamu, transfer manual, dan pelacakan pesanan.
- Bukan layanan ISBN. Tidak ada formulir pengajuan, timeline verifikasi, atau dashboard pemohon.
- Header dan footer milik toko sendiri.
- Tautan ke layanan ISBN hanya boleh muncul sebagai tautan kecil di footer: "Layanan ISBN ↗".

HEADER
- Kiri: wordmark "Unpam Press" dengan descriptor "Toko Buku Kampus".
- Navigasi: Beranda, Katalog, Kategori, Lacak Pesanan.
- Kanan: pencarian, keranjang dengan jumlah item, dan akun/masuk.
- Mobile: menu sheet, pencarian tetap mudah dijangkau, keranjang terlihat.
- Tanpa menu "Ajukan ISBN" di navigasi utama.

HALAMAN YANG DIBUAT

1. Beranda /toko
- Hero commerce, bukan hero layanan.
- Kiri: label "Penerbit kampus", judul "Buku terbitan Unpam Press, langsung dari penerbitnya." Subjudul singkat tentang katalog, checkout tamu, dan transfer manual. Tombol "Lihat katalog".
- Kanan: satu sampul buku unggulan besar dengan judul, penulis, harga, dan tombol "Lihat buku". Bila tidak ada cover asli, gunakan sampul tipografis yang rapi, bukan kotak kosong.
- Di bawah: baris kategori (Semua, Manajemen, Komunikasi, Teknologi, Pendidikan, Umum).
- Grid "Buku terbaru" 4 kolom di desktop, 2 di mobile. Kartu: sampul 3:4, kategori, judul, penulis, harga, status stok.
- Section "Cara belanja" tiga poin: checkout tanpa akun, transfer manual, lacak pesanan.
- Jangan memakai testimoni, diskon palsu, atau logo klien.

2. Katalog /toko/katalog
- Header halaman: "Katalog buku" dan jumlah buku.
- Pencarian, filter kategori, urutan (terbaru, harga termurah, termahal, judul), dan tombol terapkan.
- Grid produk yang sama. Empty state jelas.
- Pagination sederhana.

3. Detail buku /toko/buku/[slug]
- Breadcrumb ringkas.
- Kiri: sampul besar 3:4 dengan bayangan tipis.
- Kanan: kategori, judul, subjudul, penulis, harga besar, status stok, dan form tambah ke keranjang (jumlah + tombol).
- Info pengiriman: berat, dikirim dari Tangerang Selatan, ongkir dihitung saat checkout.
- Metadata: ISBN, penerbit, kategori, tanggal terbit.
- Sinopsis.
- Buku terkait di bawah, maksimal 4.

4. Keranjang /toko/keranjang
- Daftar item dengan sampul kecil, judul, penulis, harga satuan, kontrol jumlah, subtotal, hapus.
- Ringkasan lengket di kanan: subtotal, catatan ongkir dihitung saat checkout, tombol "Lanjut ke checkout".
- Empty state dengan CTA ke katalog.

5. Checkout /toko/checkout
- Form checkout tamu tanpa memaksa daftar.
- Bagian: Data Pembeli, Alamat Pengiriman, Zona Ongkir, Catatan.
- Ringkasan pesanan lengket di kanan: item, subtotal, ongkir, total.
- Tombol "Buat pesanan".
- Setelah checkout: instruksi transfer manual dan peringatan menyimpan tautan pesanan.

6. Pesanan /toko/pesanan/[nomor]
- Header: nomor pesanan, tanggal, badge status.
- Timeline status: Menunggu Pembayaran, Menunggu Verifikasi, Diproses, Dikirim, Selesai.
- Panel transfer: bank, nomor rekening, atas nama, nominal, dan form unggah bukti.
- Daftar item dan ringkasan total.
- Aksi: batalkan pesanan atau konfirmasi pesanan diterima bila relevan.

7. Lacak /toko/lacak
- Form nomor pesanan + email/nomor HP.
- Penjelasan singkat bahwa tamu bisa melacak tanpa akun.

ATURAN
- Jangan mencampur menu ISBN ke navigasi utama.
- Jangan memakai warna merah untuk harga normal atau aksen toko.
- Jangan memakai label mono uppercase, nomor edisi, tanda registrasi, atau grid cetak.
- Sampul buku boleh menjadi warna utama halaman; jangan menambahkan aksen lain.
- Semua teks UI dalam Bahasa Indonesia casual sopan.
- Tampilkan desktop 1440px dan mobile 390px untuk Beranda, Katalog, Detail, Keranjang, dan Checkout.
```

---

## Prompt 4 — Penyelarasan akhir

```text
Tinjau semua layar LPTI-ISBN, Unpam Press Store, dan gateway. Pastikan:

1. Kedua produk terasa sebagai dua web mandiri, bukan satu aplikasi dengan dua tab.
2. Gateway "/" hanya menghubungkan, tidak menampilkan katalog atau form.
3. Header, navigasi, dan footer masing-masing produk tidak saling mencampur.
4. LPTI-ISBN terasa administratif dan fokus pada status; Unpam Press Store terasa commerce dan fokus pada sampul buku.
5. Fondasi visual tetap sama: Archivo, satu aksen biru, putih/abu dingin, sudut 6–10px, sentence case.
6. Tidak ada gradient, glassmorphism, label mono uppercase, tanda registrasi, nomor edisi, atau sudut siku di semua sisi.
7. Semua tombol utama minimal 40px, fokus keyboard terlihat, dan teks kecil tetap terbaca.
8. Versi mobile tidak memadatkan dua produk ke dalam satu menu.

Keluarkan hasil sebagai kumpulan layar desktop dan mobile yang konsisten, dengan design token dan komponen yang bisa dipakai ulang di masing-masing produk.
```
