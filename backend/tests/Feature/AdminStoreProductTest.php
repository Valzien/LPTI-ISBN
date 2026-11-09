<?php

namespace Tests\Feature;

use App\Models\Seller;
use App\Models\StoreCategory;
use App\Models\StoreOrderItem;
use App\Models\StoreProduct;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\Concerns\InteractsWithApi;
use Tests\TestCase;

class AdminStoreProductTest extends TestCase
{
    use InteractsWithApi, RefreshDatabase;

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function payload(array $overrides = []): array
    {
        return array_merge([
            'title' => 'Buku Manajemen Uji',
            'subtitle' => 'Edisi Kedua',
            'author' => 'Penulis Uji',
            'publisher' => 'Unpam Press',
            'isbn' => '978-602-1234-50-1',
            'category_id' => StoreCategory::factory()->create()->id,
            'price' => 99000,
            'weight_grams' => 400,
            'stock' => 12,
            'synopsis' => 'Sinopsis buku uji.',
            'is_active' => true,
            'is_featured' => false,
        ], $overrides);
    }

    public function test_admin_can_create_update_and_archive_product(): void
    {
        Seller::factory()->create(['name' => 'Unpam Press', 'slug' => 'unpam-press']);

        $this->actingAsAdmin();

        $created = $this->postJson('/api/v1/admin/store/products', $this->payload())
            ->assertCreated()
            ->assertJsonPath('data.title', 'Buku Manajemen Uji')
            ->assertJsonPath('data.isbn', '9786021234501')
            ->assertJsonPath('data.slug', 'buku-manajemen-uji')
            ->assertJsonPath('data.is_active', true);

        $id = (int) $created->json('data.id');

        $this->assertNotNull($created->json('data.published_at'));

        $this->putJson('/api/v1/admin/store/products/'.$id, $this->payload([
            'title' => 'Buku Manajemen Revisi',
            'price' => 105000,
            'stock' => 5,
        ]))
            ->assertOk()
            ->assertJsonPath('data.price', 105000)
            ->assertJsonPath('data.stock', 5);

        $product = StoreProduct::findOrFail($id);

        StoreOrderItem::factory()->create([
            'store_product_id' => $product->id,
            'title_snapshot' => $product->title,
        ]);

        $this->deleteJson('/api/v1/admin/store/products/'.$id)
            ->assertOk()
            ->assertJsonPath('data.is_active', false);

        $this->assertDatabaseHas('store_products', ['id' => $id, 'is_active' => false]);
    }

    public function test_unused_product_is_deleted_permanently(): void
    {
        Seller::factory()->create(['slug' => 'unpam-press']);
        $product = StoreProduct::factory()->create();

        $this->actingAsAdmin();

        $this->deleteJson('/api/v1/admin/store/products/'.$product->id)->assertNoContent();

        $this->assertDatabaseMissing('store_products', ['id' => $product->id]);
    }

    public function test_admin_can_upload_cover_and_size_limit_is_enforced(): void
    {
        Storage::fake('public');
        Seller::factory()->create(['slug' => 'unpam-press']);
        $product = StoreProduct::factory()->create(['cover_path' => null]);

        $this->actingAsAdmin();

        $this->post('/api/v1/admin/store/products/'.$product->id.'/cover', [
            'cover' => UploadedFile::fake()->create('cover.jpg', 300, 'image/jpeg'),
        ], ['Accept' => 'application/json'])
            ->assertOk()
            ->assertJsonPath('data.cover_url', fn ($value) => is_string($value) && $value !== '');

        $this->assertNotNull($product->fresh()->cover_path);
        Storage::disk('public')->assertExists($product->fresh()->cover_path);

        $this->post('/api/v1/admin/store/products/'.$product->id.'/cover', [
            'cover' => UploadedFile::fake()->create('besar.jpg', 5000, 'image/jpeg'),
        ], ['Accept' => 'application/json'])
            ->assertStatus(422);
    }

    public function test_invalid_isbn_and_duplicate_slug_are_rejected(): void
    {
        Seller::factory()->create(['slug' => 'unpam-press']);
        StoreProduct::factory()->create(['slug' => 'slug-dipakai']);

        $this->actingAsAdmin();

        $this->postJson('/api/v1/admin/store/products', $this->payload(['isbn' => '12345']))
            ->assertStatus(422);

        $this->postJson('/api/v1/admin/store/products', $this->payload([
            'slug' => 'slug-dipakai',
        ]))
            ->assertStatus(422);
    }

    public function test_non_admin_cannot_manage_products(): void
    {
        Seller::factory()->create(['slug' => 'unpam-press']);
        $this->actingAsApplicant();

        $this->getJson('/api/v1/admin/store/products')->assertForbidden();
        $this->postJson('/api/v1/admin/store/products', $this->payload())->assertForbidden();
    }
}
