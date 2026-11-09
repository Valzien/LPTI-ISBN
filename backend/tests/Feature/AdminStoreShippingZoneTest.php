<?php

namespace Tests\Feature;

use App\Models\StoreOrder;
use App\Models\StoreShippingZone;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\InteractsWithApi;
use Tests\TestCase;

class AdminStoreShippingZoneTest extends TestCase
{
    use InteractsWithApi, RefreshDatabase;

    public function test_admin_can_manage_shipping_zones(): void
    {
        $this->actingAsAdmin();

        $created = $this->postJson('/api/v1/admin/store/shipping-zones', [
            'name' => 'Zona Baru',
            'cost' => 18000,
            'free_min_total' => 250000,
            'is_active' => true,
            'sort_order' => 2,
        ])
            ->assertCreated()
            ->assertJsonPath('data.name', 'Zona Baru');

        $id = (int) $created->json('data.id');

        $this->putJson('/api/v1/admin/store/shipping-zones/'.$id, [
            'name' => 'Zona Baru Revisi',
            'cost' => 20000,
            'is_active' => false,
            'sort_order' => 3,
        ])
            ->assertOk()
            ->assertJsonPath('data.cost', 20000)
            ->assertJsonPath('data.is_active', false);

        $this->deleteJson('/api/v1/admin/store/shipping-zones/'.$id)->assertNoContent();
    }

    public function test_zone_used_by_order_cannot_be_deleted(): void
    {
        $zone = StoreShippingZone::factory()->create();
        StoreOrder::factory()->create(['shipping_zone_id' => $zone->id]);

        $this->actingAsAdmin();

        $this->deleteJson('/api/v1/admin/store/shipping-zones/'.$zone->id)
            ->assertStatus(409)
            ->assertJsonPath('success', false);
    }

    public function test_public_zone_list_only_returns_active_zones(): void
    {
        StoreShippingZone::factory()->create(['name' => 'Aktif', 'is_active' => true]);
        StoreShippingZone::factory()->create(['name' => 'Nonaktif', 'is_active' => false]);

        $this->getJson('/api/v1/store/shipping-zones')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Aktif');
    }

    public function test_guest_can_track_order_with_matching_contact(): void
    {
        $order = StoreOrder::factory()->create([
            'order_number' => 'UP-20261103-0001',
            'guest_email' => 'pembeli@example.test',
            'guest_phone' => '081234567890',
        ]);

        $this->postJson('/api/v1/store/track', [
            'order_number' => $order->order_number,
            'contact' => 'pembeli@example.test',
        ])
            ->assertOk()
            ->assertJsonPath('data.order_number', $order->order_number)
            ->assertJsonPath('data.access_token', $order->access_token);

        // Nomor HP boleh ditulis dengan spasi/tanda hubung.
        $this->postJson('/api/v1/store/track', [
            'order_number' => $order->order_number,
            'contact' => '0812-3456-7890',
        ])->assertOk();

        $this->postJson('/api/v1/store/track', [
            'order_number' => $order->order_number,
            'contact' => 'orang-lain@example.test',
        ])->assertNotFound();
    }
}
