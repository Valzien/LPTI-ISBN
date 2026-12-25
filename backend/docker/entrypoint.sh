#!/bin/sh
# Entry point container backend LPTI-ISBN (Render / Docker).
# Menyiapkan direktori runtime, cache, migrasi, lalu menjalankan PHP CLI server
# pada $PORT yang diberikan platform (default 8000 untuk lokal).
set -e

cd /app

# Direktori runtime Laravel. storage/app/private sengaja dibuat ulang: bila
# Render memakai persistent disk, path ini di-mount ulang sehingga isi image
# tertimpa — direktori kosong harus tetap ada dan writable.
mkdir -p \
    storage/framework/cache/data \
    storage/framework/sessions \
    storage/framework/views \
    storage/app/private \
    storage/app/public \
    storage/logs \
    bootstrap/cache

# Cover toko disajikan dari /storage/store/covers. Symlink ini tidak ikut image
# (backend/.gitignore), jadi dibuat saat boot; aman diulang dan tidak gagal bila
# sudah ada. Tanpa ini cover terunggah akan 404 di produksi.
php artisan storage:link

# Cache konfigurasi/rute/tampilan memakai environment runtime (Render),
# bukan nilai yang ada saat build image.
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Migrasi idempoten setiap kali container mulai (deploy/restart).
# DDL Neon HARUS lewat koneksi DIRECT (tanpa -pooler/PgBouncer) — session state
# seperti SET tidak bertahan di pooling transaksional; terbukti gagal saat
# migrasi lokal lewat endpoint -pooler. Konfigurasi lokal & Render memakai
# endpoint direct via DB_HOST (docs §9.3/9.4); bila suatu saat DB_URL dipakai,
# cabang if ini menjamin migrasi tetap lewat direct (skill neon-postgres).
if [ -n "${DATABASE_URL_UNPOOLED:-}" ]; then
    DB_URL="$DATABASE_URL_UNPOOLED" php artisan migrate --force
else
    php artisan migrate --force
fi

# Seeder idempoten (aman diulang tiap boot):
# - persyaratan dokumen — hanya diisi bila tabel masih kosong;
# - akun super_admin dari ADMIN_EMAIL/ADMIN_PASSWORD — tanpa akun demo.
php artisan db:seed --class=DocumentRequirementSeeder --force
php artisan db:seed --class=AdminUserSeeder --force

# Fondasi toko (penjual Unpam Press, kategori, zona ongkir awal) — idempoten.
php artisan db:seed --class=StoreSeeder --force

# Katalog contoh untuk demo/staging. Matikan di produksi nyata.
# Cover ikut ditulis ke storage/app/public tiap boot, jadi tetap tampil walau
# container Render tidak punya persistent disk.
if [ "${SEED_DEMO_STORE:-false}" = "true" ]; then
    php artisan db:seed --class=StoreDemoProductSeeder --force
fi

# Tandai pesanan toko yang lewat batas bayar sebagai kedaluwarsa + balik stok.
php artisan store:expire-orders

# Uji penyimpanan dokumen; hasilnya terlihat di log dan tidak menghentikan boot.
php artisan documents:check || true

# Periksa layanan email (tanpa mengirim); tidak menghentikan boot.
php artisan mail:check || true

# Worker antrean di latar belakang: mengirim email. Diulang bila berhenti
# (mis. koneksi database putus) supaya email tidak menumpuk.
(
    while true; do
        php artisan queue:work --tries=3 --timeout=90 --max-time=3600 || true
        sleep 5
    done
) &

exec php artisan serve --host=0.0.0.0 --port="${PORT:-8000}"
