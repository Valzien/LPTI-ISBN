<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\Concerns\InteractsWithApi;
use Tests\TestCase;

class StoreToggleTest extends TestCase
{
    use InteractsWithApi;
    use RefreshDatabase;

    /**
     * @return array<string, array{0: string}>
     */
    public static function storeEndpoints(): array
    {
        return [
            'katalog publik' => ['/api/v1/store/products'],
            'keranjang' => ['/api/v1/store/cart'],
            'riwayat pesanan akun' => ['/api/v1/store/orders'],
            'admin toko' => ['/api/v1/admin/store/dashboard'],
        ];
    }

    #[DataProvider('storeEndpoints')]
    public function test_store_endpoint_follows_the_toggle(string $uri): void
    {
        $this->actingAsAdmin();

        config(['store.enabled' => true]);
        $this->getJson($uri)->assertOk();

        config(['store.enabled' => false]);
        $this->getJson($uri)->assertNotFound()->assertJsonPath('success', false);
    }

    public function test_isbn_endpoints_stay_available_when_store_is_disabled(): void
    {
        config(['store.enabled' => false]);
        $this->actingAsAdmin();

        $this->getJson('/api/v1/admin/dashboard')->assertOk();
        $this->getJson('/api/v1/document-requirements')->assertOk();
        $this->getJson('/api/v1/notifications')->assertOk();
    }
}
