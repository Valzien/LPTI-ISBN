<?php

namespace Database\Factories;

use App\Models\StoreShippingZone;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<StoreShippingZone>
 */
class StoreShippingZoneFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->unique()->city(),
            'cost' => fake()->numberBetween(1, 5) * 5000,
            'free_min_total' => null,
            'is_active' => true,
            'sort_order' => fake()->numberBetween(1, 10),
        ];
    }
}
