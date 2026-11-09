<?php

namespace Database\Factories;

use App\Models\StoreOrder;
use App\Models\StoreShipment;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<StoreShipment>
 */
class StoreShipmentFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'order_id' => StoreOrder::factory(),
            'courier' => 'JNE',
            'service' => 'REG',
            'tracking_number' => strtoupper(fake()->bothify('???##########')),
            'shipped_at' => now(),
            'delivered_at' => null,
            'note' => null,
        ];
    }
}
