<?php

namespace Database\Factories;

use App\Models\StoreCart;
use App\Models\StoreCartItem;
use App\Models\StoreProduct;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<StoreCartItem>
 */
class StoreCartItemFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'cart_id' => StoreCart::factory(),
            'store_product_id' => StoreProduct::factory(),
            'quantity' => fake()->numberBetween(1, 3),
        ];
    }
}
