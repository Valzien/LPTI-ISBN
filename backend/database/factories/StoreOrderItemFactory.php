<?php

namespace Database\Factories;

use App\Models\StoreOrder;
use App\Models\StoreOrderItem;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<StoreOrderItem>
 */
class StoreOrderItemFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $price = fake()->numberBetween(5, 30) * 10000;
        $quantity = fake()->numberBetween(1, 3);

        return [
            'order_id' => StoreOrder::factory(),
            'store_product_id' => null,
            'seller_id' => null,
            'title_snapshot' => fake()->sentence(3),
            'author_snapshot' => fake()->name(),
            'isbn_snapshot' => null,
            'price' => $price,
            'quantity' => $quantity,
            'weight_grams' => fake()->numberBetween(200, 900),
            'subtotal' => $price * $quantity,
        ];
    }
}
