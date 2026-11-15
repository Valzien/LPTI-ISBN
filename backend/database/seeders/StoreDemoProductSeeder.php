<?php

namespace Database\Seeders;

use App\Models\Seller;
use App\Models\StoreCategory;
use App\Models\StoreProduct;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

/**
 * Contoh katalog HANYA untuk pengembangan lokal (tidak pernah jalan di
 * produksi). Berguna agar halaman /toko dan alur checkout bisa dicoba tanpa
 * menunggu data asli dari Unpam Press.
 */
class StoreDemoProductSeeder extends Seeder
{
    public function run(): void
    {
        $seller = Seller::where('slug', 'unpam-press')->first();

        if ($seller === null) {
            return;
        }

        $category = fn (string $slug): ?int => StoreCategory::where('slug', $slug)->value('id');

        $products = [
            [
                'slug' => 'dasar-dasar-manajemen-keuangan',
                'title' => 'Dasar-Dasar Manajemen Keuangan',
                'author' => 'Tim Dosen Ekonomi Unpam',
                'category' => 'ekonomi-bisnis',
                'price' => 95000,
                'stock' => 25,
                'weight_grams' => 450,
                'isbn' => '9786021234501',
                'synopsis' => 'Pengantar konsep dan praktik manajemen keuangan untuk mahasiswa semester awal.',
                'is_featured' => true,
            ],
            [
                'slug' => 'hukum-perdata-indonesia',
                'title' => 'Hukum Perdata Indonesia',
                'author' => 'Tim Dosen Hukum Unpam',
                'category' => 'hukum',
                'price' => 120000,
                'stock' => 18,
                'weight_grams' => 600,
                'isbn' => '9786021234502',
                'synopsis' => 'Ringkasan sistematis hukum perdata beserta contoh penerapannya.',
                'is_featured' => true,
            ],
            [
                'slug' => 'metodologi-penelitian-kuantitatif',
                'title' => 'Metodologi Penelitian Kuantitatif',
                'author' => 'Dr. Ahmad Fauzi',
                'category' => 'pendidikan',
                'price' => 88000,
                'stock' => 30,
                'weight_grams' => 400,
                'isbn' => '9786021234503',
                'synopsis' => 'Panduan menyusun penelitian kuantitatif dari rumusan masalah hingga kesimpulan.',
                'is_featured' => true,
            ],
            [
                'slug' => 'pemrograman-web-modern',
                'title' => 'Pemrograman Web Modern',
                'author' => 'Tim Dosen Teknik Informatika',
                'category' => 'teknik',
                'price' => 135000,
                'stock' => 12,
                'weight_grams' => 700,
                'isbn' => '9786021234504',
                'synopsis' => 'Dasar HTML, CSS, JavaScript, hingga pengantar framework modern.',
                'is_featured' => false,
            ],
            [
                'slug' => 'komunikasi-organisasi',
                'title' => 'Komunikasi Organisasi',
                'author' => 'Dra. Siti Rahayu',
                'category' => 'sosial-humaniora',
                'price' => 79000,
                'stock' => 0,
                'weight_grams' => 350,
                'isbn' => '9786021234505',
                'synopsis' => 'Teori dan praktik komunikasi dalam organisasi modern.',
                'is_featured' => false,
            ],
            [
                'slug' => 'statistika-terapan',
                'title' => 'Statistika Terapan untuk Penelitian',
                'author' => 'Tim Dosen Matematika Unpam',
                'category' => 'umum',
                'price' => 105000,
                'stock' => 20,
                'weight_grams' => 500,
                'isbn' => '9786021234506',
                'synopsis' => 'Teknik analisis data statistik dengan contoh kasus penelitian sosial.',
                'is_featured' => false,
            ],
        ];

        foreach ($products as $data) {
            $product = StoreProduct::firstOrCreate(
                ['slug' => $data['slug']],
                [
                    'seller_id' => $seller->id,
                    'category_id' => $category($data['category']),
                    'isbn' => $data['isbn'],
                    'title' => $data['title'],
                    'author' => $data['author'],
                    'publisher' => 'Unpam Press',
                    'synopsis' => $data['synopsis'],
                    'price' => $data['price'],
                    'weight_grams' => $data['weight_grams'],
                    'stock' => $data['stock'],
                    'is_active' => true,
                    'is_featured' => $data['is_featured'],
                    'published_at' => now()->subDays(7),
                ],
            );

            $this->attachCover($product, $data['slug']);
        }
    }

    /**
     * Pasang sampul contoh (PNG 3:4 di database/seeders/assets/store-covers)
     * supaya katalog demo tidak kosong setelah migrate:fresh --seed.
     * Cover asli cukup diunggah ulang lewat panel admin dan akan menimpa ini.
     */
    private function attachCover(StoreProduct $product, string $slug): void
    {
        $disk = (string) config('store.cover.disk', 'public');
        $source = database_path('seeders/assets/store-covers/'.$slug.'.png');

        if (! is_file($source)) {
            return;
        }

        $target = 'store/covers/demo-'.$slug.'.png';

        if ($product->cover_path === $target && Storage::disk($disk)->exists($target)) {
            return;
        }

        Storage::disk($disk)->put($target, (string) file_get_contents($source), ['visibility' => 'public']);

        $product->update(['cover_path' => $target]);
    }
}
