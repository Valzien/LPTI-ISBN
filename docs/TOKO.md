# Unpam Press Store — Rencana & Kebutuhan

Dokumen ini menjawab: **"toko buku Unpam Press harus ada apa aja?"**
Isinya ruang lingkup, skema data, alur, endpoint, dan rencana bertahap —
cukup detail untuk langsung dieksekusi, tapi belum mengubah kode apa pun.

> **Status:** diimplementasikan (Tahap 10–14) di branch lokal `feat/unpam-press-store`.
> Backend + frontend toko sudah berjalan dan teruji; belum di-push/deploy ke produksi.
> Modul ISBN Tahap 1–9 tetap seperti semula.

> **Pemisahan web (Des 2026):** antarmuka toko pindah ke `frontend-toko/` dan
> akan memakai domain sendiri; `frontend/` khusus ISBN. Tidak ada lagi halaman
> gerbang bersama. API toko mati secara bawaan (`STORE_ENABLED=false`) sampai
> toko dilanjutkan. Bagian "landing dua pilar" di bawah tinggal catatan sejarah.
>
> **Harus dibereskan sebelum toko dirilis:**
>
> 1. Stok bisa dikembalikan dua kali bila pembatalan dan kedaluwarsa berjalan
>    bersamaan (`OrderStatusService::apply()` tidak mengunci baris pesanan).
> 2. Pesanan langsung kedaluwarsa bila bukti ditolak setelah batas bayar lewat.
> 3. Notifikasi ISBN dan toko masih tercampur di endpoint `/notifications`.
> 4. Peran `admin` masih mencakup ISBN dan toko sekaligus.

---

## 1. Keputusan yang sudah disepakati

| Topik | Keputusan | Konsekuensi teknis |
|---|---|---|
| Model penjualan | **Single seller (Unpam Press) sekarang**, skema **siap multi-penjual** | Tabel `sellers` dibuat sejak awal; produk & item pesanan menyimpan `seller_id`. UI penjual menyusul. |
| Pembayaran | **Manual transfer + verifikasi admin** sekarang; **payment gateway menyusul** (Unpam sudah punya) | Tabel `store_payments` + interface `PaymentGateway` + kolom `provider`/`provider_reference` disiapkan dari awal. |
| Ongkir | **Zona + tarif flat**, resi diinput manual admin | Tabel `store_shipping_zones`; tanpa API kurir. |
| Checkout | **Guest checkout boleh**, akun opsional | Pesanan punya `access_token` untuk akses tamu; keranjang guest pakai cookie. |
| Katalog | Admin mengelola produk; opsional tarik dari pengajuan ISBN yang sudah `isbn_assigned` | `store_products.book_submission_id` nullable. |
| Pajak | Harga dianggap final (buku umumnya bebas PPN) — belum ada perhitungan pajak | Tidak ada kolom pajak di v1. |

---

## 2. Aktor & hak akses

| Aktor | Bisa apa | Catatan |
|---|---|---|
| **Pengunjung (guest)** | Lihat katalog, detail buku, keranjang, checkout, lacak pesanan | Tidak perlu akun |
| **Pembeli terdaftar** | Semua di atas + riwayat pesanan tersimpan + alamat tersimpan (fase 2) | Pakai role yang sudah ada (`applicant`), **tanpa role baru** |
| **Admin / Verifikator** (`admin`) | Kelola produk, pesanan, ongkir, verifikasi pembayaran, input resi, laporan | Sama seperti area admin ISBN |
| **Super Admin** (`super_admin`) | Semua di atas + kelola penjual (fase marketplace) | `sellers` dikelola super_admin |
| **Penjual lain** (fase 2) | Kelola produk & pesanan miliknya sendiri | Butuh role/relasi baru — **belum** di v1 |

Semua aksi admin toko masuk **audit log** (pola `AuditLogger` yang sudah ada).

---

## 3. Ruang lingkup

### 3.1 MVP (wajib ada)

**Katalog**
- [ ] Daftar buku: grid + cover, judul, penulis, harga, stok, kategori
- [ ] Pencarian (judul/penulis/ISBN) + filter kategori + urutan (terbaru/termurah/termahal)
- [ ] Detail buku: cover, sinopsis, spesifikasi (ISBN, penulis, penerbit, halaman, ukuran, berat), stok, tombol beli
- [ ] SEO: slug, metadata, sitemap, gambar `next/image`
- [ ] Halaman "stok habis" yang tetap bisa dilihat

**Keranjang & checkout**
- [ ] Keranjang guest (cookie) & login (auto-merge saat login)
- [ ] Ubah qty, hapus item, validasi stok real-time
- [ ] Checkout: data pembeli (nama, email, HP), alamat kirim, pilih zona ongkir, catatan
- [ ] Ringkasan biaya: subtotal + ongkir = total (integer rupiah)
- [ ] Reservasi stok saat pesanan dibuat (anti-oversell)

**Pesanan & pembayaran manual**
- [ ] Halaman pesanan (nomor + token akses untuk tamu)
- [ ] Instruksi transfer (rekening dari konfigurasi, bukan hardcode)
- [ ] Upload bukti transfer (≤ 4 MB, PDF/JPG/PNG) → status `awaiting_confirmation`
- [ ] Batas bayar 24 jam → auto `expired`, stok kembali
- [ ] Lacak pesanan: nomor pesanan + email/HP
- [ ] Pembeli bisa batalkan pesanan sebelum dibayar

**Admin toko**
- [ ] CRUD produk + upload cover + aktif/nonaktif + stok + harga + berat
- [ ] Daftar pesanan + filter status + detail
- [ ] Verifikasi / tolak bukti bayar (dengan alasan)
- [ ] Proses → input resi (kurir + nomor) → selesai
- [ ] CRUD zona ongkir
- [ ] Dashboard: penjualan hari ini/bulan ini, pesanan baru, stok menipis
- [ ] Export CSV pesanan/penjualan

**Landing page `/` (dua pilar)**
- [ ] Hero: dua CTA — **Beli Buku** (`/toko`) & **Ajukan ISBN** (`/ajukan-isbn` atau `/login`)
- [ ] Katalog unggulan (6–8 buku) langsung di landing
- [ ] Ringkasan alur ISBN + persyaratan (konten lama dipindah/diringkas)
- [ ] Info Unpam Press, kontak, disclaimer "bukan portal resmi Perpusnas"
- [ ] Halaman statis: Syarat & Ketentuan, Kebijakan Privasi, Kebijakan Pengembalian

### 3.2 Fase 2 (ditunda, tapi disiapkan di skema)

- Payment gateway (Midtrans/Xendit/gateway Unpam) via adapter
- Multi-penjual: onboarding penjual, komisi, pencairan dana (payout), split pesanan per penjual
- Rating & ulasan pembeli (hanya pembeli terverifikasi)
- Voucher/diskon, wishlist, alamat tersimpan, e-book (produk digital)
- Notifikasi email/WhatsApp (sekarang in-app saja)
- Integrasi kurir (RajaOngkir) untuk ongkir otomatis

---

## 4. Peta halaman (frontend)

### Publik (tanpa login)
| Path | Isi |
|---|---|
| `/` | Landing dua pilar + katalog unggulan |
| `/toko` | Katalog lengkap + search/filter/sort |
| `/toko/[slug]` | Detail buku |
| `/keranjang` | Keranjang |
| `/checkout` | Form checkout |
| `/pesanan/[nomor]?token=…` | Detail pesanan (tamu & pembeli) |
| `/lacak` | Form lacak pesanan |
| `/ajukan-isbn` | Info alur + persyaratan ISBN (konten landing lama) |
| `/login`, `/register` | Sudah ada |
| `/syarat-ketentuan`, `/kebijakan-privasi`, `/kebijakan-pengembalian` | Statis |

### Pembeli login
| Path | Isi |
|---|---|
| `/akun/pesanan` | Riwayat pesanan |
| `/akun/pesanan/[id]` | Detail + upload bukti + konfirmasi terima |

### Admin
| Path | Isi |
|---|---|
| `/admin/toko` | Dashboard toko |
| `/admin/toko/produk` | Daftar produk (filter aktif/stok habis) |
| `/admin/toko/produk/baru`, `/admin/toko/produk/[id]` | Form produk |
| `/admin/toko/pesanan`, `/admin/toko/pesanan/[id]` | Kelola pesanan |
| `/admin/toko/ongkir` | Zona & tarif |
| `/admin/toko/laporan` | Laporan penjualan + CSV |
| `/admin/toko/penjual` | **Fase 2** (super_admin) |

Navbar publik diubah jadi: **Beranda · Toko · Lacak Pesanan · Ajukan ISBN · Masuk/Daftar**.

---

## 5. Skema database (siap marketplace)

Semua nominal **integer rupiah** (bukan float), berat **gram**, waktu `timestamps`.
Prefix `store_` dipakai agar tidak rancu dengan tabel ISBN.

### 5.1 `sellers`
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint | |
| name | string | seed: "Unpam Press" |
| slug | string unique | |
| description | text nullable | |
| logo_path | string nullable | |
| contact_email, contact_phone | string nullable | tampil di halaman produk |
| commission_rate | decimal(5,2) nullable | dipakai fase 2 |
| is_active | boolean default true | |
| timestamps | | |

### 5.2 `store_categories`
`id`, `name`, `slug` (unique), `description` nullable, `sort_order` smallint, `is_active`, `timestamps`.

### 5.3 `store_products`
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint | |
| seller_id | FK sellers | default seller Unpam Press |
| category_id | FK store_categories nullable | |
| book_submission_id | FK book_submissions nullable | tautan ke pengajuan ISBN |
| isbn | string nullable unique | boleh kosong untuk buku tanpa ISBN |
| slug | string unique | dasar URL `/toko/{slug}` |
| title, subtitle, author, publisher | string | |
| synopsis | text nullable | |
| cover_path | string nullable | object storage (publik) |
| price | unsigned integer | rupiah |
| weight_grams | unsigned integer default 300 | untuk hitung ongkir fase 2 |
| stock | integer unsigned default 0 | stok tersedia |
| is_active | boolean default true | sembunyikan tanpa hapus |
| is_featured | boolean default false | tampil di landing |
| published_at | timestamp nullable | |
| timestamps | | |

Index: `(is_active, published_at)`, `category_id`, `seller_id`, `title` (cari).

### 5.4 `store_carts` + `store_cart_items`
`store_carts`: `id`, `user_id` nullable FK, `guest_token` string(64) nullable unique, `expires_at` nullable, `timestamps`.
`store_cart_items`: `id`, `cart_id` FK cascade, `store_product_id` FK, `quantity` unsigned smallint, `timestamps`, unique `(cart_id, store_product_id)`.

### 5.5 `store_orders`
| Kolom | Catatan |
|---|---|
| order_number | unique, format `UP-YYYYMMDD-XXXX` |
| access_token | string(64), untuk akses tamu |
| user_id | nullable FK (guest = null) |
| guest_name, guest_email, guest_phone | wajib untuk guest |
| shipping_name, shipping_phone, shipping_address | snapshot, tidak ikut berubah |
| shipping_city, shipping_province, shipping_postal_code | |
| shipping_zone_id | FK nullable |
| subtotal, shipping_cost, discount_total, total | integer |
| status | string (enum `OrderStatus`) |
| cancel_reason | text nullable |
| expires_at | timestamp nullable (24 jam) |
| paid_at, shipped_at, completed_at, cancelled_at | nullable |
| timestamps | |

Index: `status`, `created_at`, `user_id`, `guest_email`.

### 5.6 `store_order_items`
`id`, `order_id` FK cascade, `store_product_id` nullable FK (set null saat produk dihapus), `seller_id` FK, `title_snapshot`, `author_snapshot`, `isbn_snapshot`, `price`, `quantity`, `weight_grams`, `subtotal`, `timestamps`.

> Snapshot wajib: riwayat pesanan tidak boleh berubah kalau admin mengedit produk.

### 5.7 `store_payments`
`id`, `order_id` FK, `method` (`manual_transfer` / `gateway`), `provider` nullable, `provider_reference` nullable (unique bila ada), `amount`, `status` (`pending`, `awaiting_verification`, `verified`, `rejected`, `expired`, `refunded`), `proof_path` nullable (privat), `verified_by` nullable FK users, `verified_at`, `rejection_reason` nullable, `paid_at` nullable, `raw_payload` json nullable, `timestamps`.

### 5.8 `store_shipments`
`id`, `order_id` FK, `courier`, `service` nullable, `tracking_number` nullable, `shipped_at`, `delivered_at` nullable, `note` nullable, `timestamps`.
(Boleh >1 baris per order — siap untuk split per penjual di fase 2.)

### 5.9 `store_shipping_zones`
`id`, `name`, `cost`, `free_min_total` nullable, `is_active`, `sort_order`, `timestamps`.

### 5.10 `store_order_status_histories`
`id`, `order_id` FK, `from_status` nullable, `to_status`, `actor_id` nullable FK, `note` nullable, `created_at`.
(Pola sama dengan `submission_status_histories`.)

### 5.11 Fase 2 (belum dibuat)
`store_product_images` (galeri), `store_product_reviews`, `store_payouts`, `store_vouchers`.

---

## 6. State machine pesanan

```mermaid
stateDiagram-v2
    [*] --> PendingPayment : checkout (stok direservasi)
    PendingPayment --> AwaitingConfirmation : pembeli unggah bukti transfer
    AwaitingConfirmation --> Paid : admin verifikasi
    AwaitingConfirmation --> PendingPayment : admin tolak bukti (alasan)
    PendingPayment --> Cancelled : pembeli/admin batal
    PendingPayment --> Expired : lewat 24 jam
    AwaitingConfirmation --> Cancelled : pembeli/admin batal
    Paid --> Processing : admin kemas
    Paid --> Cancelled : admin batal (refund manual)
    Processing --> Shipped : admin input resi
    Shipped --> Completed : pembeli konfirmasi terima / admin selesaikan
    Cancelled --> [*]
    Expired --> [*]
    Completed --> [*]
```

| Dari | Aksi | Aktor | Efek samping |
|---|---|---|---|
| — | checkout | guest / pembeli | `pending_payment`, stok −qty, `expires_at` +24 jam, riwayat |
| `pending_payment` | unggah bukti | pembeli | `awaiting_confirmation`, `store_payments` dibuat |
| `awaiting_confirmation` | verifikasi | admin | `paid`, `store_payments.verified`, `paid_at` |
| `awaiting_confirmation` | tolak bukti | admin | kembali `pending_payment` (stok tetap direservasi) |
| `pending_payment`/`awaiting_confirmation` | batal | pembeli/admin | `cancelled`, stok kembali |
| `pending_payment` | auto-expire | sistem | `expired`, stok kembali |
| `paid` | proses | admin | `processing` |
| `processing` | kirim | admin | `shipped` + resi |
| `shipped` | selesai | pembeli/admin | `completed` |
| `paid` | batal | admin | `cancelled` + refund manual (dicatat di catatan) |

Aturan tambahan:
- Transisi divalidasi terpusat di `OrderStatusService` (satu pintu, pola `SubmissionStatusService`).
- Stok **direservasi saat checkout** (bukan saat bayar) supaya tidak oversell.
- Pesanan `cancelled`/`expired` mengembalikan stok **tepat sekali** (`stock_restored_at` atau cek status).

---

## 7. Alur utama

### 7.1 Beli buku (guest)

```mermaid
flowchart TD
    A["/toko — cari & pilih buku"] --> B["Detail buku /toko/{slug}"]
    B --> C["Tambah ke keranjang<br/>(cookie guest, 30 hari)"]
    C --> D["/keranjang — ubah qty"]
    D --> E["/checkout — data pembeli + alamat + zona ongkir"]
    E --> F{"Stok masih cukup?"}
    F -- "tidak" --> D
    F -- "ya" --> G["Buat pesanan (transaksi DB)<br/>stok dikurangi, total dihitung server"]
    G --> H["Halaman pesanan + instruksi transfer<br/>batas 24 jam"]
    H --> I["Upload bukti transfer"]
    I --> J["Status: menunggu konfirmasi"]
    J --> K["Admin verifikasi"]
    K -- "valid" --> L["Status: dibayar → dikemas → dikirim + resi"]
    K -- "tidak valid" --> I
    L --> M["Pembeli lacak / konfirmasi terima"]
    M --> N["Selesai"]
    G -. "lewat 24 jam" .-> O["Expired — stok kembali"]
```

### 7.2 Admin memproses pesanan

```mermaid
flowchart LR
    P["/admin/toko/pesanan"] --> Q["Filter status: menunggu konfirmasi"]
    Q --> R["Buka detail + cek bukti transfer"]
    R --> S{"Dana masuk?"}
    S -- "ya" --> T["Verifikasi → dibayar"]
    S -- "tidak" --> U["Tolak + alasan"]
    T --> V["Kemas → status diproses"]
    V --> W["Input kurir + nomor resi → dikirim"]
    W --> X["Pembeli terima → selesai"]
```

### 7.3 Pembayaran gateway (nanti, tanpa ubah alur)

`PaymentGateway` interface + `PaymentGatewayManager`:

```text
STORE_PAYMENT_DRIVER=manual            # sekarang
STORE_PAYMENT_DRIVER=unpam_gateway     # nanti
```

Pesanan & status tetap sama; yang berubah hanya cara mendapatkan `paid`
(upload manual vs webhook `POST /api/v1/store/payments/webhook/{provider}`).
Webhook wajib: verifikasi signature, idempotensi lewat `provider_reference` unik,
dan tidak boleh memakai `auth:sanctum`.

---

## 8. Stok, uang, dan konsistensi

| Hal | Aturan |
|---|---|
| Oversell | checkout dalam **DB transaction** + `lockForUpdate()` baris produk |
| Reservasi | stok dikurangi saat pesanan dibuat |
| Restore | hanya sekali, saat `cancelled`/`expired`/`rejected` permanen |
| Nominal | integer rupiah; total **selalu dihitung ulang di server** (jangan percaya klien) |
| Harga berubah | pesanan lama tetap pakai snapshot |
| Produk dihapus | pakai `is_active=false`; item pesanan tetap aman (`set null`) |
| Expiry | cek malas saat membaca pesanan + command `store:expire-orders` (jadwal tiap 15 menit bila cron tersedia) |

---

## 9. Upload & penyimpanan

| Berkas | Ukuran | Format | Akses | Disk |
|---|---|---|---|---|
| Cover produk | ≤ 2 MB | JPG/PNG/WebP | **publik** | object storage |
| Bukti transfer | ≤ 4 MB | PDF/JPG/PNG | **privat** (pemilik + admin) | private disk |

> ⚠️ **Wajib object storage untuk cover.** Render free bersifat *ephemeral*:
> file lokal hilang saat redeploy/restart (masalah yang sama dengan dokumen ISBN).
> Opsi: Cloudflare R2 (10 GB gratis), Cloudinary, atau Supabase Storage.
> Konfigurasi lewat `STORE_COVER_DISK` + `STORAGE_URL`; dev boleh pakai disk lokal.

Validasi gambar dilakukan dari **isi berkas** (bukan ekstensi), seperti pola
`StoreDocumentRequest` yang sudah ada.

---

## 10. API endpoint

### Publik (tanpa auth)
| Method | Endpoint | Guna |
|---|---|---|
| GET | `/api/v1/store/products` | katalog (q, category, sort, min/max price, page) |
| GET | `/api/v1/store/products/{slug}` | detail |
| GET | `/api/v1/store/categories` | daftar kategori aktif |
| GET | `/api/v1/store/shipping-zones` | pilihan ongkir di checkout |
| GET | `/api/v1/store/settings` | rekening, kontak, jam layanan (dari config) |
| POST | `/api/v1/store/track` | lacak: nomor + email/HP → token akses |

### Keranjang & pesanan (auth opsional — guest token)
| Method | Endpoint | Guna |
|---|---|---|
| GET | `/api/v1/store/cart` | isi keranjang |
| POST | `/api/v1/store/cart/items` | tambah (produk + qty) |
| PATCH/DELETE | `/api/v1/store/cart/items/{id}` | ubah / hapus |
| POST | `/api/v1/store/checkout` | buat pesanan |
| GET | `/api/v1/store/orders` | riwayat (wajib login) |
| GET | `/api/v1/store/orders/{orderNumber}` | detail (token) |
| POST | `/api/v1/store/orders/{orderNumber}/cancel` | batal |
| POST | `/api/v1/store/orders/{orderNumber}/payment-proof` | upload bukti |
| POST | `/api/v1/store/payments/webhook/{provider}` | **fase 2**, tanpa auth |

### Admin
| Method | Endpoint | Guna |
|---|---|---|
| GET/POST | `/api/v1/admin/store/products` | daftar (filter) / buat |
| PUT/DELETE | `/api/v1/admin/store/products/{id}` | ubah / arsipkan |
| POST | `/api/v1/admin/store/products/{id}/cover` | upload cover |
| GET | `/api/v1/admin/store/orders` | daftar + filter status |
| GET | `/api/v1/admin/store/orders/{id}` | detail + riwayat |
| POST | `/api/v1/admin/store/orders/{id}/verify-payment` | verifikasi bukti |
| POST | `/api/v1/admin/store/orders/{id}/reject-payment` | tolak bukti |
| POST | `/api/v1/admin/store/orders/{id}/process` | mulai kemas |
| POST | `/api/v1/admin/store/orders/{id}/ship` | kurir + resi |
| POST | `/api/v1/admin/store/orders/{id}/complete` | selesai |
| POST | `/api/v1/admin/store/orders/{id}/cancel` | batal |
| GET/POST/PUT/DELETE | `/api/v1/admin/store/shipping-zones` | zona ongkir |
| GET | `/api/v1/admin/store/reports/sales` | ringkasan penjualan |
| GET | `/api/v1/admin/store/reports/sales.csv` | export |
| GET/POST/PUT | `/api/v1/admin/store/sellers` | fase 2 (super_admin) |

Middleware: `auth:sanctum` + `admin` untuk `/admin/store/*`; endpoint publik
tanpa auth; endpoint keranjang memakai token bila ada (`$request->user('sanctum')`).

---

## 11. Landing page `/` (dua pilar)

Struktur yang diusulkan:

1. **Navbar** — logo Unpam Press · Toko · Lacak Pesanan · Ajukan ISBN · Masuk/Daftar
2. **Hero** — "Dari naskah menjadi buku, dari buku sampai ke pembaca"
   - CTA 1 (utama): **Beli Buku** → `/toko`
   - CTA 2: **Ajukan ISBN** → `/ajukan-isbn`
3. **Katalog unggulan** — 6–8 produk `is_featured`, kartu harga + tombol beli
4. **Dua pilar** — kartu besar: Toko Buku vs Penerbitan ISBN (siapa yang cocok)
5. **Cara pesan** — 4 langkah: pilih buku → checkout → transfer → terima
6. **Alur pengajuan ISBN** — ringkasan 4 langkah (konten lama) + tautan persyaratan
7. **Tentang Unpam Press** — alamat, kontak, jam layanan
8. **Footer** — kebijakan, disclaimer "bukan portal resmi Perpusnas", ©

Teknis:
- `/` tetap **statis/ISR** (`revalidate` 5 menit); data katalog diambil lewat
  helper fetch publik **tanpa cookie** (jangan pakai `apiFetch` yang membaca sesi).
- Gagal ambil katalog → section katalog disembunyikan, landing tetap tampil.
- Semua CTA punya versi mobile (sticky bar bawah: Beli Buku / Ajukan ISBN).

---

## 12. Non-fungsional & keamanan

| Aspek | Aturan |
|---|---|
| Akses tamu | nomor pesanan **tidak cukup**; wajib `access_token` acak atau verifikasi email/HP |
| Privasi | alamat/HP tidak pernah muncul di endpoint publik; CSV admin dimasking |
| Rate limit | checkout 10/menit, upload bukti 5/menit, lacak 10/menit, tambah keranjang 30/menit |
| Validasi | server-side semua (harga, qty, ongkir, total); klien hanya usulan |
| Audit | semua aksi admin (produk, verifikasi, resi, batal) → `audit_logs` |
| Idempotensi | verifikasi pembayaran & webhook aman dipanggil dua kali |
| SEO | metadata per produk, `sitemap.ts`, JSON-LD `Product` + `Offer` |
| Performa | `next/image`, lazy load, katalog ter-paginasi (12/halaman) |
| Aksesibilitas | form berlabel, fokus terlihat, kontras AA |
| Uji | feature test: stok, transisi, akses tamu, verifikasi ganda, upload |

---

## 13. Notifikasi (in-app, pola yang sudah ada)

| Pemicu | Penerima |
|---|---|
| Pesanan baru dibuat | admin & super_admin |
| Bukti transfer diunggah | admin & super_admin |
| Pembayaran diverifikasi / ditolak | pembeli (guest: halaman pesanan) |
| Pesanan dikirim (+ resi) | pembeli |
| Pesanan dibatalkan / expired | pembeli |
| Stok menipis (< 5) | admin |

Email/WA **belum** aktif (konsisten dengan modul ISBN: `MAIL_MAILER=log`).

---

## 14. Laporan & dashboard admin

- Total penjualan (hari ini, 7 hari, bulan ini), jumlah pesanan per status
- Produk terlaris (qty & omzet), stok menipis, produk nonaktif
- Daftar pesanan butuh tindakan (menunggu konfirmasi > 1 hari)
- Export CSV: pesanan (tanpa data sensitif berlebih) + rekap penjualan
- Kartu ringkas di `/admin` (dashboard utama) — "Pesanan baru", "Perlu verifikasi"

---

## 15. Rencana bertahap

| Tahap | Deliverable | Selesai bila |
|---|---|---|
| **10. Fondasi & landing** | Migrasi 10 tabel, model + enum, seed seller/kategori, admin CRUD produk + cover, landing dua pilar (`/`), halaman `/ajukan-isbn` | Admin bisa menambah produk; produk tampil di landing; `/` bukan halaman starter lagi |
| **11. Katalog publik** | `/toko`, `/toko/[slug]`, search/filter/sort, SEO + sitemap, halaman stok habis | Pembeli bisa menjelajah katalog tanpa login |
| **12. Keranjang & checkout** | Cart guest/login + merge, checkout, pembuatan pesanan + reservasi stok, halaman pesanan, `/lacak` | Pesanan tercipta, stok berkurang, total benar |
| **13. Pembayaran & fulfillment** | Upload bukti, verifikasi/tolak admin, proses/kirim/resi/selesai, auto-expire, notifikasi, riwayat status | Siklus penuh pesanan berjalan di staging |
| **14. Laporan & polish** | Dashboard toko, laporan + CSV, halaman legal, audit, uji beban ringan, dokumentasi | Semua acceptance criteria lulus |

Setiap tahap: test + `pint` + `eslint` + `next build`, lalu update `docs/DATABASE.md`,
`docs/API.md`, `docs/ALUR.md`, dan `README.md`.

---

## 16. Acceptance criteria (ringkas)

- [ ] `/` menampilkan landing dua pilar (bukan halaman starter) dan CTA mengarah benar
- [ ] Produk aktif tampil di `/toko`; produk nonaktif tidak
- [ ] Guest bisa checkout tanpa akun dan membuka pesanannya lewat tautan bertoken
- [ ] Total pesanan selalu sama dengan perhitungan server (subtotal + ongkir)
- [ ] Dua checkout bersamaan untuk stok terakhir: satu sukses, satu gagal jelas (409)
- [ ] Bukti transfer > 4 MB atau format salah ditolak 422
- [ ] Admin verifikasi → status `paid`; tolak → kembali `pending_payment` + alasan
- [ ] Resi tersimpan & tampil di halaman pembeli
- [ ] Pesanan lewat 24 jam → `expired`, stok kembali tepat sekali
- [ ] Tamu tidak bisa membuka pesanan orang lain (404)
- [ ] Semua aksi admin tercatat di audit log
- [ ] Laporan CSV terunduh dan angkanya cocok dengan daftar pesanan

---

## 17. Yang perlu disiapkan (dari sisi Unpam Press)

- [ ] **Rekening pembayaran** (bank, nomor, atas nama) → masuk env, bukan kode
- [ ] **Kontak admin toko** (WA/email) untuk halaman bantuan
- [ ] **Zona ongkir awal** + tarif (mis. dalam kota / Jawa / luar Jawa)
- [ ] **Kategori** buku (mis. Teknik, Ekonomi, Hukum, Umum)
- [ ] **Data produk awal** (10–20 buku): judul, penulis, ISBN, harga, stok, berat, sinopsis, cover
- [ ] **Kebijakan** pengembalian/refund & privasi (teks singkat bisa gua bantu susun)
- [ ] **Object storage** untuk cover (R2/Cloudinary/Supabase) + kredensial
- [ ] Konfirmasi: e-book dijual juga atau fisik saja dulu?

---

## 18. Risiko & mitigasi

| Risiko | Mitigasi |
|---|---|
| Oversell stok | reservasi + `lockForUpdate` + uji konkurensi |
| Bukti transfer palsu | verifikasi manual admin + audit + rekonsiliasi mutasi bank |
| Storage hilang saat redeploy | wajib object storage untuk cover |
| Alamat/HP bocor | tidak pernah di endpoint publik, akses bertoken, CSV dimasking |
| Ongkir salah | tarif flat per zona + konfirmasi admin sebelum kirim |
| Skema tidak siap marketplace | `seller_id` sudah ada di produk & item pesanan sejak v1 |
| Gateway datang mendadak | interface `PaymentGateway` + kolom provider/ref disiapkan |

---

## 19. Dampak ke dokumen & deployment

- `docs/DATABASE.md` — tambah 10 tabel + relasi
- `docs/API.md` — tambah grup `store` dan `admin/store`
- `docs/ALUR.md` + `docs/ALUR.drawio` — tambah alur pesanan
- `docs/DEPLOYMENT.md` — env baru: `STORE_PAYMENT_DRIVER`, `STORE_BANK_*`,
  `STORE_COVER_DISK`, `STORE_CONTACT_*`, plus catatan object storage
- `README.md` — status modul toko

---

## 20. Status implementasi (9 November 2026)

### Backend — selesai
- 11 migrasi toko: `sellers`, `store_categories`, `store_products`,
  `store_shipping_zones`, `store_carts`, `store_cart_items`, `store_orders`,
  `store_order_items`, `store_payments`, `store_shipments`,
  `store_order_status_histories`.
- Enum `OrderStatus`, `PaymentStatus`, `PaymentMethod`; 11 model + relasi;
  factory semua model; seeder `StoreSeeder` + `StoreDemoProductSeeder`.
- Service: `CartService`, `CheckoutService`, `OrderStatusService`,
  `PaymentService`, `OrderNumberGenerator` (reservasi stok dengan
  `lockForUpdate`, pengembalian stok tepat sekali via `stock_restored_at`).
- Controller publik (katalog, keranjang, checkout, pesanan, lacak, bukti
  transfer) dan admin (produk + cover, pesanan, zona ongkir, dasbor, laporan
  + CSV). Semua aksi admin masuk audit log.
- Rate limiter `store-cart`, `store-checkout`, `store-proof`, `store-track`;
  command `store:expire-orders` + jadwal tiap 10 menit; notifikasi in-app
  `StoreOrderStatusChanged`.
- 27 feature test toko; total **187 test lulus** (`php artisan test --compact`).

### Frontend — selesai
- Landing `/` dua pilar; konten ISBN dipindah ke `/ajukan-isbn`.
- Halaman publik: `/toko`, `/toko/[slug]`, `/keranjang`, `/checkout`,
  `/pesanan/[nomor]` (token tamu), `/lacak`, dan `/akun/pesanan`.
- Halaman admin: `/admin/toko` (dasbor), `produk` (list/baru/ubah + cover),
  `pesanan` (list/detail + aksi verifikasi/kirim/batal), `ongkir`, `laporan`
  (+ unduh CSV lewat Route Handler BFF).
- Keranjang tamu memakai cookie httpOnly `store_cart_token`; bukti transfer
  diunduh lewat proxy `/api/store/payments/[id]/proof` (token tetap di server).
- Navigasi publik & sidebar admin diperbarui; `npm run lint` dan
  `npm run build` sukses (40 rute).

### Menjalankan lokal
```powershell
cd backend
php artisan migrate --env=local
php artisan db:seed --env=local
php artisan storage:link --env=local
php artisan serve --env=local          # http://localhost:8000

cd ..\frontend
npm run dev                            # http://localhost:3000
```
Akun demo admin: `admin.utama@example.com` / `password` (dari `UserSeeder`).

### Belum termasuk v1
- Persetujuan kebijakan privasi di form daftar `frontend-toko`: `POST /register`
  kini mewajibkan `accept_privacy`, jadi tambahkan sebelum toko dirilis.
- Payment gateway otomatis (driver `manual`; kolom `provider` disiapkan).
- UI multi-penjual (skema `sellers` + `seller_id` sudah siap).
- Object storage cover untuk produksi (lokal memakai disk `public`).
- Notifikasi email/WhatsApp otomatis (saat ini notifikasi in-app).
