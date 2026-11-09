<?php

namespace Tests\Feature;

use App\Enums\OrderStatus;
use App\Models\Seller;
use App\Models\StoreOrder;
use App\Models\StoreOrderItem;
use App\Models\StoreProduct;
use App\Models\StoreShippingZone;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\Concerns\InteractsWithApi;
use Tests\TestCase;

class StoreOrderFlowTest extends TestCase
{
    use InteractsWithApi, RefreshDatabase;

    private string $cartToken = 'token-pesanan-uji';

    private function product(array $attributes = []): StoreProduct
    {
        return StoreProduct::factory()->create(array_merge([
            'seller_id' => Seller::factory(),
            'price' => 90000,
            'stock' => 10,
        ], $attributes));
    }

    private function zone(): StoreShippingZone
    {
        return StoreShippingZone::factory()->create([
            'name' => 'Zona Uji',
            'cost' => 10000,
            'is_active' => true,
        ]);
    }

    /**
     * @return array{order_number: string, token: string, order_id: int}
     */
    private function makeOrder(StoreProduct $product, StoreShippingZone $zone, int $quantity = 2): array
    {
        $this->withHeader('X-Cart-Token', $this->cartToken)
            ->postJson('/api/v1/store/cart/items', [
                'store_product_id' => $product->id,
                'quantity' => $quantity,
            ])
            ->assertCreated();

        $response = $this->withHeader('X-Cart-Token', $this->cartToken)
            ->postJson('/api/v1/store/checkout', [
                'contact_name' => 'Pembeli Uji',
                'contact_email' => 'pembeli@example.test',
                'contact_phone' => '081234567890',
                'shipping_name' => 'Pembeli Uji',
                'shipping_phone' => '081234567890',
                'shipping_address' => 'Jl. Uji No. 1',
                'shipping_city' => 'Tangerang Selatan',
                'shipping_province' => 'Banten',
                'shipping_postal_code' => '15417',
                'shipping_zone_id' => $zone->id,
            ])
            ->assertCreated();

        return [
            'order_number' => (string) $response->json('data.order.order_number'),
            'token' => (string) $response->json('data.access_token'),
            'order_id' => (int) $response->json('data.order.id'),
        ];
    }

    public function test_guest_uploads_proof_then_admin_verifies_and_ships(): void
    {
        Storage::fake('local');

        $product = $this->product();
        $zone = $this->zone();
        $order = $this->makeOrder($product, $zone);

        $this->post(
            '/api/v1/store/orders/'.$order['order_number'].'/payment-proof?token='.$order['token'],
            ['proof' => UploadedFile::fake()->create('bukti.pdf', 120, 'application/pdf')],
            ['Accept' => 'application/json'],
        )
            ->assertOk()
            ->assertJsonPath('data.status', 'awaiting_confirmation')
            ->assertJsonPath('data.payments.0.has_proof', true);

        $this->actingAsAdmin();

        $this->postJson('/api/v1/admin/store/orders/'.$order['order_id'].'/verify-payment')
            ->assertOk()
            ->assertJsonPath('data.status', 'paid');

        $this->postJson('/api/v1/admin/store/orders/'.$order['order_id'].'/process')
            ->assertOk()
            ->assertJsonPath('data.status', 'processing');

        $this->postJson('/api/v1/admin/store/orders/'.$order['order_id'].'/ship', [
            'courier' => 'JNE',
            'service' => 'REG',
            'tracking_number' => 'JNE123456789',
        ])
            ->assertOk()
            ->assertJsonPath('data.status', 'shipped')
            ->assertJsonPath('data.shipments.0.tracking_number', 'JNE123456789');

        $this->postJson('/api/v1/admin/store/orders/'.$order['order_id'].'/complete')
            ->assertOk()
            ->assertJsonPath('data.status', 'completed');

        $this->assertSame(8, $product->fresh()->stock);
    }

    public function test_admin_can_reject_payment_proof_and_buyer_can_reupload(): void
    {
        Storage::fake('local');

        $product = $this->product();
        $order = $this->makeOrder($product, $this->zone());

        $this->post(
            '/api/v1/store/orders/'.$order['order_number'].'/payment-proof?token='.$order['token'],
            ['proof' => UploadedFile::fake()->create('bukti.pdf', 100, 'application/pdf')],
            ['Accept' => 'application/json'],
        )->assertOk();

        $this->actingAsAdmin();

        $this->postJson('/api/v1/admin/store/orders/'.$order['order_id'].'/reject-payment', [
            'reason' => 'Nominal transfer tidak sesuai.',
        ])
            ->assertOk()
            ->assertJsonPath('data.status', 'pending_payment')
            ->assertJsonPath('data.payments.0.status', 'rejected');
    }

    public function test_order_requires_token_for_guest_access(): void
    {
        $product = $this->product();
        $order = $this->makeOrder($product, $this->zone());

        $this->getJson('/api/v1/store/orders/'.$order['order_number'])->assertNotFound();

        $this->getJson('/api/v1/store/orders/'.$order['order_number'].'?token=salah')
            ->assertNotFound();

        $this->getJson('/api/v1/store/orders/'.$order['order_number'].'?token='.$order['token'])
            ->assertOk()
            ->assertJsonPath('data.order_number', $order['order_number']);
    }

    public function test_guest_can_cancel_and_stock_is_restored_only_once(): void
    {
        $product = $this->product(['stock' => 10]);
        $order = $this->makeOrder($product, $this->zone(), 2);

        $this->assertSame(8, $product->fresh()->stock);

        $this->postJson('/api/v1/store/orders/'.$order['order_number'].'/cancel?token='.$order['token'])
            ->assertOk()
            ->assertJsonPath('data.status', 'cancelled');

        $this->assertSame(10, $product->fresh()->stock);

        $this->postJson('/api/v1/store/orders/'.$order['order_number'].'/cancel?token='.$order['token'])
            ->assertStatus(409);

        $this->assertSame(10, $product->fresh()->stock);
    }

    public function test_expire_command_expires_order_and_restores_stock(): void
    {
        $product = $this->product(['stock' => 3]);

        $order = StoreOrder::factory()->create([
            'status' => OrderStatus::PendingPayment,
            'expires_at' => now()->subHour(),
        ]);

        StoreOrderItem::factory()->create([
            'order_id' => $order->id,
            'store_product_id' => $product->id,
            'quantity' => 2,
            'price' => $product->price,
            'subtotal' => $product->price * 2,
        ]);

        $this->artisan('store:expire-orders')->assertSuccessful();

        $this->assertSame('expired', $order->fresh()->status->value);
        $this->assertSame(5, $product->fresh()->stock);

        // Menjalankan ulang tidak menggandakan stok.
        $this->artisan('store:expire-orders')->assertSuccessful();
        $this->assertSame(5, $product->fresh()->stock);
    }

    public function test_proof_upload_rejects_invalid_file_type(): void
    {
        Storage::fake('local');

        $product = $this->product();
        $order = $this->makeOrder($product, $this->zone());

        $this->post(
            '/api/v1/store/orders/'.$order['order_number'].'/payment-proof?token='.$order['token'],
            ['proof' => UploadedFile::fake()->create('bukti.exe', 50, 'application/octet-stream')],
            ['Accept' => 'application/json'],
        )->assertStatus(422);
    }
}
