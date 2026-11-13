# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Pengguna utama adalah **mahasiswa dan dosen Universitas Pamulang** yang mencari buku terbitan Unpam Press, sekaligus penulis/dosen yang mengurus pendaftaran ISBN. Kedua kebutuhan dianggap **sama penting**: toko buku dan layanan ISBN bukan fitur sampingan satu sama lain.

Audiensi pendukung yang sudah ada di produk:

- **Pemohon ISBN** — penulis, dosen, atau penerbit yang mengajukan ISBN, mengunggah dokumen, dan memantau verifikasi.
- **Pembeli tamu** — pengunjung yang ingin membeli buku tanpa membuat akun.
- **Pembeli terdaftar** — memakai akun yang sama untuk pengajuan ISBN dan riwayat pesanan.
- **Admin/verifikator** — memverifikasi pengajuan ISBN, memverifikasi pembayaran toko, memproses pesanan, dan input resi.
- **Super admin** — mengelola akun pengguna dan, di fase berikutnya, penjual lain.

## Product Purpose

LPTI-ISBN menyatukan dua pekerjaan yang biasanya terpisah: **mengurus pendaftaran ISBN secara tertib** dan **membeli buku terbitan Unpam Press langsung dari penerbitnya**. Satu tempat, satu pengalaman, tanpa memaksa pengguna berpindah portal.

Keberhasilan berarti:

- Pemohon tahu persis di tahap mana pengajuan ISBN-nya dan apa langkah berikutnya.
- Pembeli bisa menemukan buku, checkout, membayar, dan melacak pesanan tanpa kebingungan.
- Admin bisa menyelesaikan verifikasi dan pengiriman dengan alur yang jelas dan tercatat.

## Positioning

Kombinasi **layanan pengajuan ISBN + toko resmi penerbit kampus** dalam satu platform. Produk lain bisa meniru katalog atau formulir, tetapi tidak bisa mengklaim sebagai jalur langsung ke Unpam Press beserta konteks kampusnya.

Platform ini **bukan portal resmi Perpustakaan Nasional (Perpusnas)** dan tidak menerbitkan ISBN otomatis. Nomor ISBN hanya dicatat admin setelah ditetapkan secara sah oleh pihak berwenang. Posisi ini harus tetap terlihat jujur, bukan disembunyikan.

## Operating Context

- Mahasiswa dan dosen mengakses dari desktop maupun ponsel, sering di lingkungan kampus dengan koneksi yang tidak selalu stabil.
- Pengajuan ISBN melibatkan unggah dokumen persyaratan, verifikasi admin, revisi, dan pencatatan nomor ISBN manual.
- Pembelian buku memakai **transfer bank manual**: pembeli mentransfer, mengunggah bukti, lalu admin memverifikasi.
- Ongkir dihitung **flat per zona**; resi kurir diinput manual oleh admin.
- Pembeli tamu memegang tautan pesanan bertoken; pembeli terdaftar bisa melihat riwayat di akun.
- Bahasa produk adalah Bahasa Indonesia. Nada yang disepakati: **casual sopan** (misalnya “kamu/Anda”), hangat dan mudah dipahami, bukan “lo/gua”, dan tetap pantas untuk penerbit akademik.
- Pengembangan saat ini **local-only**; produksi belum boleh disentuh sampai UI dan alur disetujui.

## Capabilities and Constraints

### Yang sudah ada

- Landing dua pilar: pendaftaran ISBN + toko buku.
- Katalog publik dengan pencarian, filter kategori, urutan, dan paginasi.
- Detail buku: cover, sinopsis, spesifikasi, stok, harga, dan tombol tambah ke keranjang.
- Keranjang tamu (cookie httpOnly) dan keranjang akun; checkout tamu tanpa daftar.
- Reservasi stok saat checkout untuk mencegah oversell.
- Pembayaran transfer manual + unggah bukti (maks. 4 MB, PDF/JPG/PNG).
- Verifikasi/tolak pembayaran oleh admin, dengan alasan penolakan.
- Status pesanan: `pending_payment`, `awaiting_confirmation`, `paid`, `processing`, `shipped`, `completed`, `cancelled`, `expired`.
- Pembatalan otomatis setelah 24 jam dengan pengembalian stok.
- Ongkir zona + tarif flat, termasuk opsi gratis ongkir.
- Input resi manual; pelacakan pesanan tamu lewat nomor pesanan + email/HP.
- Admin toko: dasbor, CRUD produk + cover, daftar/detail pesanan, zona ongkir, laporan penjualan + ekspor CSV.
- Skema siap multi-penjual (`sellers`, `seller_id`) dan siap payment gateway (`provider`, `provider_reference`), tetapi keduanya belum diaktifkan.

### Batasan yang harus dipertahankan

- **Single seller** (Unpam Press) untuk versi ini; jangan tampilkan fitur marketplace yang belum ada.
- Tidak ada payment gateway otomatis, API kurir, pajak, voucher, wishlist, ulasan, atau e-book di v1.
- Cover maksimum **4 MB**; bukti transfer disimpan privat.
- Nomor ISBN tidak boleh di-generate atau dikarang oleh sistem.
- Jangan menampilkan logo instansi pemerintah atau mengklaim afiliasi resmi dengan Perpusnas.
- Frontend: Next.js 16 App Router, React 19, Tailwind CSS 4, komponen shadcn/Base UI. Backend: Laravel REST API. Jangan ubah kontrak API saat merombak UI.
- Data demo (6 produk, zona ongkir, akun admin) hanya untuk pengembangan; jangan menganggapnya sebagai katalog resmi.

### Keputusan yang masih terbuka

- Logo/aset resmi Unpam Press belum tersedia; jangan mengarang logo resmi.
- Katalog dan konten akhir (buku, harga, kontak, alamat) belum final.
- Visual direction is now implemented across public, applicant, and admin surfaces; remaining work is content and real assets.

## Brand Commitments

- Nama yang dipakai: **LPTI-ISBN** untuk platform, **Unpam Press** untuk penerbit/toko.
- Nada: **casual sopan** — ramah, langsung, tidak birokratis, tetapi tidak slang berlebihan.
- Karakter yang harus terasa: penerbit kampus yang kredibel, hangat, dan lokal; bukan marketplace generik atau startup yang berteriak.
- Disclaimer wajib: LPTI-ISBN bukan portal resmi Perpusnas; ISBN dicatat manual setelah sah ditetapkan.
- Tidak ada aset logo/guideline resmi yang tersedia. Arah visual baru boleh dirancang, tetapi tidak boleh mengklaim identitas resmi yang belum diberikan.
- Arah visual yang dipilih: **netral institusional** — permukaan putih, garis rambut abu dingin, tinta nyaris hitam, satu aksen biru Unpam, sudut 6px, dan label sentence case. Rincian ada di `DESIGN.md`.

## Evidence on Hand

- Kode aplikasi lengkap di `frontend/` dan `backend/`.
- Dokumentasi produk dan teknis di `docs/` (`TOKO.md`, `API.md`, `DATABASE.md`, `DEPLOYMENT.md`, dll.).
- Katalog demo: 6 produk seed, 4 zona ongkir, akun admin demo.
- **Belum ada** testimoni pelanggan, studi kasus, data penjualan nyata, foto kegiatan, atau materi pers resmi. Jangan mengarang bukti sosial.
- **Belum ada** logo, foto produk asli, atau aset merek resmi. Cover buku saat ini adalah aset demo.

## Product Principles

1. **Dua pintu, satu kepercayaan.** Layanan ISBN dan toko buku berbagi satu pengalaman yang tenang dan kredibel; jangan biarkan nuansa jualan menenggelamkan kepatuhan ISBN.
2. **Jelas sebelum cantik.** Status, harga, ongkir, dan langkah berikutnya harus terbaca dalam sekali lihat. Kejelasan operasional menang atas dekorasi.
3. **Tamu dulu, akun belakangan.** Membeli dan melacak pesanan tidak boleh terhalang registrasi. Akun adalah kemudahan, bukan pintu masuk.
4. **Proses manual yang jujur.** Transfer, verifikasi, dan resi memang dikerjakan manusia; UI harus menjelaskan waktu tunggu dan bukti yang dibutuhkan tanpa janji palsu.
5. **Karakter penerbit kampus.** Hangat, akademik, dan lokal — bukan template toko online yang bisa ditukar dengan merek apa pun.
