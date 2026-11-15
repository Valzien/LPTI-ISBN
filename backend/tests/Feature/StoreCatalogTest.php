<?php

namespace Tests\Feature;

use App\Models\StoreCategory;
use App\Models\StoreProduct;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StoreCatalogTest extends TestCase
{
    use RefreshDatabase;

    public function test_catalog_only_lists_active_and_published_products(): void
    {
        $visible = StoreProduct::factory()->create(['title' => 'Buku Tampil']);
        StoreProduct::factory()->inactive()->create(['title' => 'Buku Nonaktif']);
        StoreProduct::factory()->draft()->create(['title' => 'Buku Draf']);

        $response = $this->getJson('/api/v1/store/products')->assertOk();

        $response->assertJsonCount(1, 'data');
        $response->assertJsonPath('data.0.title', 'Buku Tampil');
        $response->assertJsonPath('data.0.id', $visible->id);
        $response->assertJsonPath('meta.total', 1);
    }

    public function test_catalog_list_exposes_cover_url(): void
    {
        StoreProduct::factory()->create(['cover_path' => 'store/covers/contoh.png']);

        $this->getJson('/api/v1/store/products')
            ->assertOk()
            ->assertJsonPath('data.0.cover_url', fn ($value): bool => is_string($value) && str_contains($value, 'store/covers/contoh.png'));
    }

    public function test_catalog_can_search_and_filter_by_category(): void
    {
        $category = StoreCategory::factory()->create(['slug' => 'teknik']);
        StoreProduct::factory()->create([
            'title' => 'Pemrograman Web',
            'category_id' => $category->id,
        ]);
        StoreProduct::factory()->create(['title' => 'Manajemen Keuangan']);

        $this->getJson('/api/v1/store/products?q=pemrograman')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.title', 'Pemrograman Web');

        $this->getJson('/api/v1/store/products?category=teknik')
            ->assertOk()
            ->assertJsonCount(1, 'data');
    }

    public function test_product_detail_is_hidden_when_not_published(): void
    {
        $product = StoreProduct::factory()->inactive()->create();

        $this->getJson('/api/v1/store/products/'.$product->slug)->assertNotFound();
    }

    public function test_product_detail_returns_category_and_seller(): void
    {
        $product = StoreProduct::factory()->featured()->create();

        $this->getJson('/api/v1/store/products/'.$product->slug)
            ->assertOk()
            ->assertJsonPath('data.slug', $product->slug)
            ->assertJsonPath('data.is_featured', true)
            ->assertJsonStructure([
                'data' => ['id', 'title', 'price', 'stock', 'cover_url', 'category', 'seller'],
            ]);
    }

    public function test_categories_only_list_active_with_visible_product_counts(): void
    {
        $active = StoreCategory::factory()->create(['slug' => 'aktif']);
        StoreCategory::factory()->create(['slug' => 'nonaktif', 'is_active' => false]);

        StoreProduct::factory()->create(['category_id' => $active->id]);
        StoreProduct::factory()->inactive()->create(['category_id' => $active->id]);

        $this->getJson('/api/v1/store/categories')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'aktif')
            ->assertJsonPath('data.0.products_count', 1);
    }
}
