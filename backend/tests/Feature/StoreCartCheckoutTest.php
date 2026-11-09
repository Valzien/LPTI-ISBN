<?php

namespace Tests\Feature;

use App\Models\Seller;
use App\Models\StoreCategory;
use App\Models\StoreProduct;
use App\Models\StoreShippingZone;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\InteractsWithApi;
use Tests\TestCase;

class StoreCartCheckoutTest extends TestCase
{
    use InteractsWithApi, RefreshDatabase;

    private string $token = 'guest-cart-token-uji-123';

    /**
     * @param  array<string, mixed>  $attributes
     */
    private function product(array $attributes = []): StoreProduct
    {
        return StoreProduct::factory()->create(array_merge([
            'seller_id' => Seller::factory(),
            'category_id' => StoreCategory::factory(),
            'price' => 80000,
            'stock' => 10,
            'weight_grams' => 400,
        ], $attributes));
    }

    private function zone(array $attributes = []): StoreShippingZone
    {
        return StoreShippingZone::factory()->create(array_merge([
            'name' => 'Tangerang Selatan',
            'cost' => 12000,
            'free_min_total' => null,
            'is_active' => true,
        ], $attributes));
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function checkoutPayload(StoreShippingZone $zone, array $overrides = []): array
    {
        return array_merge([
            'contact_name' => 'Pembeli Uji',
            'contact_email' => 'pembeli@example.test',
            'contact_phone' => '081234567890',
            'shipping_name' => 'Pembeli Uji',
            'shipping_phone' => '081234567890',
            'shipping_address' => 'Jl. Pendidikan No. 1',
            'shipping_city' => 'Tangerang Selatan',
            'shipping_province' => 'Banten',
            'shipping_postal_code' => '15417',
            'shipping_zone_id' => $zone->id,
            'notes' => 'Tolong dibungkus rapi.',
        ], $overrides);
    }

    private function addToCart(StoreProduct $product, int $quantity = 1): void
    {
        $this->withHeader('X-Cart-Token', $this->token)
            ->postJson('/api/v1/store/cart/items', [
                'store_product_id' => $product->id,
                'quantity' => $quantity,
            ])
            ->assertCreated();
    }

    public function test_guest_can_add_to_cart_and_checkout(): void
    {
        $product = $this->product(['price' => 80000, 'stock' => 10]);
        $zone = $this->zone(['cost' => 12000]);

        $this->withHeader('X-Cart-Token', $this->token)
            ->postJson('/api/v1/store/cart/items', [
                'store_product_id' => $product->id,
                'quantity' => 2,
            ])
            ->assertCreated()
            ->assertJsonPath('data.count', 2)
            ->assertJsonPath('data.subtotal', 160000);

        $response = $this->withHeader('X-Cart-Token', $this->token)
            ->postJson('/api/v1/store/checkout', $this->checkoutPayload($zone))
            ->assertCreated()
            ->assertJsonPath('data.order.status', 'pending_payment')
            ->assertJsonPath('data.order.subtotal', 160000)
            ->assertJsonPath('data.order.shipping_cost', 12000)
            ->assertJsonPath('data.order.total', 172000)
            ->assertJsonPath('data.order.items.0.quantity', 2);

        $this->assertNotEmpty($response->json('data.access_token'));

        $this->assertSame(8, $product->fresh()->stock);
        $this->assertSame(0, $this->withHeader('X-Cart-Token', $this->token)
            ->getJson('/api/v1/store/cart')
            ->json('data.count'));
    }

    public function test_free_shipping_threshold_is_applied(): void
    {
        $product = $this->product(['price' => 100000]);
        $zone = $this->zone(['cost' => 20000, 'free_min_total' => 150000]);

        $this->addToCart($product, 2);

        $this->withHeader('X-Cart-Token', $this->token)
            ->postJson('/api/v1/store/checkout', $this->checkoutPayload($zone))
            ->assertCreated()
            ->assertJsonPath('data.order.shipping_cost', 0)
            ->assertJsonPath('data.order.total', 200000);
    }

    public function test_checkout_fails_and_stock_is_untouched_when_stock_insufficient(): void
    {
        $product = $this->product(['stock' => 2]);
        $zone = $this->zone();

        $this->addToCart($product, 2);

        $product->update(['stock' => 1]);

        $this->withHeader('X-Cart-Token', $this->token)
            ->postJson('/api/v1/store/checkout', $this->checkoutPayload($zone))
            ->assertStatus(422)
            ->assertJsonPath('success', false);

        $this->assertSame(1, $product->fresh()->stock);
    }

    public function test_cart_quantity_cannot_exceed_stock(): void
    {
        $product = $this->product(['stock' => 2]);

        $this->withHeader('X-Cart-Token', $this->token)
            ->postJson('/api/v1/store/cart/items', [
                'store_product_id' => $product->id,
                'quantity' => 3,
            ])
            ->assertStatus(422)
            ->assertJsonPath('success', false);
    }

    public function test_inactive_product_or_zone_is_rejected(): void
    {
        $product = $this->product();
        $zone = $this->zone(['is_active' => false]);

        $this->addToCart($product, 1);

        $this->withHeader('X-Cart-Token', $this->token)
            ->postJson('/api/v1/store/checkout', $this->checkoutPayload($zone))
            ->assertStatus(422);

        $product->update(['is_active' => false]);

        $this->withHeader('X-Cart-Token', $this->token)
            ->postJson('/api/v1/store/checkout', $this->checkoutPayload($this->zone()))
            ->assertStatus(422);
    }

    public function test_logged_in_user_gets_order_history_and_guest_cart_is_merged(): void
    {
        $product = $this->product(['stock' => 5]);
        $zone = $this->zone();

        $this->addToCart($product, 2);

        $user = $this->actingAsApplicant();

        // Saat login, keranjang tamu otomatis digabung ke keranjang akun.
        $this->withHeader('X-Cart-Token', $this->token)
            ->getJson('/api/v1/store/cart')
            ->assertOk()
            ->assertJsonPath('data.count', 2);

        $this->withHeader('X-Cart-Token', $this->token)
            ->postJson('/api/v1/store/checkout', $this->checkoutPayload($zone))
            ->assertCreated()
            ->assertJsonPath('data.order.contact.email', 'pembeli@example.test');

        $this->getJson('/api/v1/store/orders')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.status', 'pending_payment');
    }

    public function test_guest_cannot_see_checkout_with_empty_cart(): void
    {
        $zone = $this->zone();

        $this->withHeader('X-Cart-Token', 'token-tanpa-cart')
            ->postJson('/api/v1/store/checkout', $this->checkoutPayload($zone))
            ->assertStatus(422)
            ->assertJsonPath('success', false);
    }
}
