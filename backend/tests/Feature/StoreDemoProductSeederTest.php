<?php

namespace Tests\Feature;

use App\Models\StoreProduct;
use Database\Seeders\StoreDemoProductSeeder;
use Database\Seeders\StoreSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class StoreDemoProductSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_demo_seeder_attaches_cover_files_to_every_product(): void
    {
        Storage::fake('public');

        $this->seed([StoreSeeder::class, StoreDemoProductSeeder::class]);

        $products = StoreProduct::query()->get();

        $this->assertCount(6, $products);

        foreach ($products as $product) {
            $this->assertNotNull($product->cover_path, 'Cover belum terpasang untuk '.$product->slug);
            Storage::disk('public')->assertExists($product->cover_path);
        }
    }

    public function test_demo_seeder_does_not_duplicate_products(): void
    {
        Storage::fake('public');

        $this->seed([StoreSeeder::class, StoreDemoProductSeeder::class]);
        $this->seed(StoreDemoProductSeeder::class);

        $this->assertSame(6, StoreProduct::query()->count());
    }
}
