<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Saklar modul toko
    |--------------------------------------------------------------------------
    |
    | Selama false, semua endpoint /store dan /admin/store membalas 404.
    | Tabel dan data tidak disentuh. Nyalakan saat web toko siap dirilis.
    |
    */

    'enabled' => (bool) env('STORE_ENABLED', false),

    /*
    |--------------------------------------------------------------------------
    | Informasi pembayaran & kontak toko
    |--------------------------------------------------------------------------
    |
    | Jangan hardcode nomor rekening di kode. Isi lewat environment produksi
    | (docs/DEPLOYMENT.md) agar bisa diganti tanpa deploy ulang.
    |
    */

    'bank' => [
        'name' => env('STORE_BANK_NAME', 'Bank'),
        'account' => env('STORE_BANK_ACCOUNT', ''),
        'holder' => env('STORE_BANK_HOLDER', 'Unpam Press'),
    ],

    'contact' => [
        'whatsapp' => env('STORE_CONTACT_WHATSAPP'),
        'email' => env('STORE_CONTACT_EMAIL'),
    ],

    'order' => [
        'expiry_hours' => (int) env('STORE_ORDER_EXPIRY_HOURS', 24),
        'guest_cart_cookie' => env('STORE_GUEST_CART_COOKIE', 'store_cart_token'),
    ],

    'cover' => [
        'disk' => env('STORE_COVER_DISK', 'public'),
        'max_kb' => (int) env('STORE_COVER_MAX_KB', 4096),
    ],

    'proof' => [
        'disk' => env('STORE_PROOF_DISK', 'local'),
        'max_kb' => (int) env('STORE_PROOF_MAX_KB', 4096),
    ],

    /*
    |--------------------------------------------------------------------------
    | Driver pembayaran
    |--------------------------------------------------------------------------
    |
    | `manual` = transfer + verifikasi admin (v1). Nilai lain disiapkan untuk
    | payment gateway Unpam (fase 2) — lihat docs/TOKO.md §7.3.
    |
    */

    'payment_driver' => env('STORE_PAYMENT_DRIVER', 'manual'),

];
