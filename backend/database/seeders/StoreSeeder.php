<?php

namespace Database\Seeders;

use App\Models\Seller;
use App\Models\StoreCategory;
use App\Models\StoreShippingZone;
use Illuminate\Database\Seeder;

/**
 * Fondasi toko: penjual default (Unpam Press), kategori, dan zona ongkir awal.
 *
 * Seeder idempoten: aman dijalankan ulang tiap deploy, dan TIDAK menimpa data
 * yang sudah diedit admin (firstOrCreate). Tarif zona adalah contoh awal —
 * admin menyesuaikannya di menu Toko → Ongkir.
 */
class StoreSeeder extends Seeder
{
    public function run(): void
    {
        Seller::firstOrCreate(
            ['slug' => 'unpam-press'],
            [
                'name' => 'Unpam Press',
                'description' => 'Penerbit Universitas Pamulang.',
                'contact_email' => config('store.contact.email'),
                'contact_phone' => config('store.contact.whatsapp'),
                'is_active' => true,
            ],
        );

        $categories = [
            ['name' => 'Umum', 'slug' => 'umum'],
            ['name' => 'Teknik', 'slug' => 'teknik'],
            ['name' => 'Ekonomi & Bisnis', 'slug' => 'ekonomi-bisnis'],
            ['name' => 'Hukum', 'slug' => 'hukum'],
            ['name' => 'Pendidikan', 'slug' => 'pendidikan'],
            ['name' => 'Sosial & Humaniora', 'slug' => 'sosial-humaniora'],
        ];

        foreach ($categories as $index => $category) {
            StoreCategory::firstOrCreate(
                ['slug' => $category['slug']],
                [
                    'name' => $category['name'],
                    'sort_order' => $index + 1,
                    'is_active' => true,
                ],
            );
        }

        $zones = [
            ['name' => 'Tangerang Selatan', 'cost' => 10000, 'sort_order' => 1],
            ['name' => 'Jabodetabek', 'cost' => 15000, 'sort_order' => 2],
            ['name' => 'Pulau Jawa', 'cost' => 25000, 'sort_order' => 3],
            ['name' => 'Luar Pulau Jawa', 'cost' => 45000, 'sort_order' => 4],
        ];

        foreach ($zones as $zone) {
            StoreShippingZone::firstOrCreate(
                ['name' => $zone['name']],
                [
                    'cost' => $zone['cost'],
                    'is_active' => true,
                    'sort_order' => $zone['sort_order'],
                ],
            );
        }

        if (app()->environment('local')) {
            $this->call(StoreDemoProductSeeder::class);
        }
    }
}
